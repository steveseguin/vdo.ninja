import { createMeshcastOutput } from '../meshcast-output.js?ver=1';
import { IcecastPublisher } from './icecast-publisher.js?v=6';

export function addPodcastOutput(studio, container, createElement, tr) {
  const row = createElement('div', 'iso-config-row multistream-row');
  const actions = createElement('div', 'iso-config-row__actions');
  row.append(createElement('div', 'iso-config-row__label', { translate: 'Multistream' }), actions);
  const panel = createElement('div', 'iso-config-advanced icecast-config multistream-config');
  const body = createElement('div', 'iso-config-advanced__body icecast-config__body');
  panel.append(body);
  container.append(row, panel);

  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const monitor = new Audio();
  const output = createMeshcastOutput(render, release);
  let expanded = false;
  let artwork, filename, mixer, video, timer, update, mixLabel, listen, startButton;
  let group = false;
  let starting = false;

  function button(text, handler, secondary = false) {
    const element = createElement('button', 'iso-config-row__button' + (secondary ? ' iso-config-row__button--secondary' : ''), {
      type: 'button', text: tr(text)
    });
    element.onclick = handler;
    return element;
  }

  function field(text, input) {
    const field = createElement('div', 'icecast-config__field');
    const label = createElement('span', 'icecast-config__label', { translate: text });
    field.append(label, input);
    if (input.tagName === 'SELECT') input.setAttribute('aria-label', tr(text));
    body.append(field);
  }

  function controls(...elements) {
    const line = createElement('div', 'iso-config-row__actions');
    line.append(...elements);
    return line;
  }

  function participants() {
    const seen = new Set();
    return studio.getIcecastMixParticipants().filter(person => {
      const track = person.stream.getAudioTracks()[0];
      if (!track || track.readyState === 'ended' || !track.enabled || seen.has(track.id)) return false;
      seen.add(track.id);
      return true;
    });
  }

  function videos() {
    return Object.values(studio.session.rpcs || {}).map(peer => peer.videoElement)
      .filter(el => el && el.videoWidth && el.videoHeight && el.srcObject && el.srcObject.getVideoTracks().some(t => t.enabled && t.readyState === 'live'));
  }

  function draw() {
    const ctx = canvas.getContext('2d');
    const feeds = group ? videos() : artwork ? [artwork] : [];
    ctx.fillStyle = '#101621';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!feeds.length) {
      ctx.fillStyle = '#f4f6ff';
      ctx.font = '600 68px system-ui';
      ctx.textAlign = 'center';
      const title = group ? tr('Waiting for video') : output.grant.label;
      const lines = [''];
      for (const word of title.split(/\s+/)) {
        const i = lines.length - 1;
        const line = (lines[i] + ' ' + word).trim();
        if (lines[i] && ctx.measureText(line).width > 1140 && i < 4) lines.push(word);
        else lines[i] = line;
      }
      lines.forEach((line, i) => ctx.fillText(line, 640, 384 + (i - (lines.length - 1) / 2) * 84, 1140));
      return;
    }
    const columns = Math.ceil(Math.sqrt(feeds.length));
    const width = canvas.width / columns;
    const height = canvas.height / Math.ceil(feeds.length / columns);
    feeds.forEach((feed, index) => {
      const w = feed.videoWidth || feed.naturalWidth;
      const h = feed.videoHeight || feed.naturalHeight;
      const scale = Math.min(width / w, height / h);
      const x = index % columns;
      const y = Math.floor(index / columns);
      const count = Math.min(columns, feeds.length - y * columns);
      ctx.drawImage(feed, (canvas.width - count * width) / 2 + x * width + (width - w * scale) / 2,
        y * height + (height - h * scale) / 2, w * scale, h * scale);
    });
  }

  function chooseImage() {
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = 'image/jpeg,image/png,image/webp';
    picker.onchange = async () => {
      const file = picker.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        if (output.phase !== 'idle') return;
        artwork = image;
        filename = file.name;
        render();
      } catch (error) {
        studio.setStatusMessage(tr('Choose a JPG, PNG or WebP image.'));
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    picker.click();
  }

  function refreshMix() {
    if (mixer) mixer.refreshSources();
    if (!expanded || output.phase !== 'idle' || !mixLabel) return;
    const people = participants();
    const names = people.map(p => p.role === 'host-mic' ? tr('Host') : p.label || p.uuid);
    const label = names.join(' + ') || tr('Enable the host mic or add a guest.');
    if (mixLabel.textContent !== label) mixLabel.textContent = label;
    listen.hidden = !names.length;
    listen.disabled = !names.length;
    if (startButton) startButton.disabled = starting || !names.length || (group && !videos().length);
    if (!video && output.grant) draw();
  }

  async function getMix() {
    if (!mixer) {
      mixer = new IcecastPublisher({ audioContext: studio.audioContext, getParticipants: participants });
      const current = mixer;
      const context = await mixer.ensureAudioContext();
      if (current !== mixer) return null;
      mixer.startMix(context);
    }
    if (!mixer.destination || !mixer.sourceNodes.size) throw new Error(tr('Enable a microphone or add a guest.'));
    return mixer.destination.stream;
  }

  function stopListening() {
    monitor.pause();
    monitor.srcObject = null;
    if (listen) listen.textContent = tr('Listen');
  }

  async function listenToMix() {
    if (monitor.srcObject) return stopListening();
    try {
      const mix = await getMix();
      if (!mix || !expanded || output.phase !== 'idle') return;
      monitor.srcObject = mix;
      await monitor.play();
      listen.textContent = tr('Stop listening');
    } catch (error) {
      stopListening();
      studio.setStatusMessage(error.message);
    }
  }

  async function publish() {
    if (starting) return;
    starting = true;
    startButton.disabled = true;
    stopListening();
    try {
      const mix = await getMix();
      if (!mix || !output.preview || !expanded) return;
      draw();
      video = canvas.captureStream(group ? 25 : 2);
      timer = setInterval(draw, group ? 40 : 500);
      await output.start(new MediaStream([...mix.getAudioTracks(), ...video.getVideoTracks()]));
    } catch (error) {
      output.stop(error.message);
    } finally {
      starting = false;
    }
  }

  function release() {
    clearInterval(timer);
    clearInterval(update);
    stopListening();
    if (video) video.getTracks().forEach(track => track.stop());
    video = null;
    if (mixer) {
      if (mixer.destination) mixer.destination.stream.getTracks().forEach(track => track.stop());
      mixer.stop({ quiet: true }).catch(() => {});
      mixer = null;
    }
    if (!output.grant) {
      expanded = false;
      artwork = null;
      filename = '';
    }
  }

  function toggle() {
    expanded = !expanded;
    if (!expanded && output.phase === 'idle') release();
    render();
  }

  function render() {
    const grant = output.grant;
    const preview = output.preview;
    const active = output.phase !== 'idle';
    clearInterval(update);
    mixLabel = null;
    startButton = null;
    actions.textContent = '';
    body.textContent = '';
    panel.hidden = !grant || !expanded;
    const status = createElement('span', 'iso-config-row__status', { role: 'status' });
    if (!grant) {
      const connect = button(output.busy ? 'Connecting…' : 'Connect Meshcast', output.connect);
      connect.disabled = output.busy;
      actions.append(connect);
    } else {
      if (active) {
        const stop = button(output.phase === 'live' ? (preview.reconnect_protection ? 'Stop sending' : 'Stop live') : 'Cancel', () => output.stop());
        stop.dataset.state = 'enabled';
        actions.append(stop);
      }
      const settings = button(expanded ? 'Hide settings' : 'Settings', toggle, true);
      settings.setAttribute('aria-expanded', String(expanded));
      actions.append(settings);
      status.dataset.state = 'linked';
      status.textContent = output.busy ? tr('Checking…') : grant.label;
      if (active) {
        const channels = output.channels();
        const confirmed = channels.filter(c => c.label === 'Forwarding').length;
        status.textContent = output.phase === 'starting' ? tr('Connecting…') : channels.length ? confirmed + '/' + channels.length + ' ' + tr('forwarding') : tr('Publisher connected');
        if (confirmed !== channels.length || output.phase === 'starting') status.dataset.state = 'pending';
      }
    }
    if (output.hold) {
      status.dataset.state = 'pending';
      status.textContent = tr('Channels may still be live.');
    }
    if (output.error) {
      status.dataset.state = 'error';
      status.textContent = tr(output.error);
    }
    if (status.textContent) actions.append(status);
    if (active || (expanded && grant)) update = setInterval(refreshMix, 1200);
    if (panel.hidden) return;
    if (preview && !active) {
      const server = createElement('select', 'icecast-config__input');
      Meshcast.servers(server, preview);
      server.onchange = () => output.refresh(server.value);
      if (server.options.length) field('Publishing server', server);
      const mode = createElement('select', 'icecast-config__input');
      mode.add(new Option(tr('Cover art + audio'), 'art'));
      mode.add(new Option(tr('Group video'), 'group'));
      mode.value = group ? 'group' : 'art';
      mode.onchange = () => { group = mode.value === 'group'; render(); };
      field('Output', mode);
      if (!group) field('Cover art', controls(createElement('span', '', { text: filename || tr('Show title') }), button('Choose image', chooseImage, true)));
      body.append(canvas);
      mixLabel = document.createElement('span');
      listen = button(monitor.srcObject ? 'Stop listening' : 'Listen', listenToMix, true);
      field('Audio mix', controls(mixLabel, listen));
    }
    if (active || !grant.canPublish) {
      for (const channel of output.channels()) {
        const badge = createElement('span', 'iso-config-row__status', { text: tr(channel.label) });
        badge.dataset.state = channel.label === 'Forwarding' ? 'ready' : 'pending';
        body.append(controls(createElement('span', '', { text: channel.name }), badge));
        output.updateRetry(badge, channel, tr);
      }
    } else if (preview) {
      const list = document.createElement('div');
      for (const item of preview.enabled_destinations) list.append(createElement('div', '', { text: item.name }));
      if (!list.childNodes.length) list.textContent = tr('No destinations enabled.');
      field('Destinations', list);
    }
    if ((preview && preview.reconnect_protection) || output.hold) {
      const dashboard = button('Open Meshcast', () => window.open(grant.dashboard, '_blank', 'noopener,noreferrer'), true);
      body.append(controls(createElement('span', '', { translate: 'Reconnect protection is on. End the broadcast in Meshcast.' }), dashboard));
    }
    const options = controls(button('Manage', output.manage, true));
    body.append(options);
    if (active || output.busy) return;
    options.append(button('Change stream', output.connect, true), button('Disconnect', output.disconnect, true));
    if (preview && !output.error) {
      const count = preview.enabled_destinations.length;
      startButton = button(!count ? 'Publish stream' : count === 1 ? 'Go live on 1 channel' : 'Go live on ' + count + ' channels', publish);
      body.append(startButton);
    } else if (grant.canPublish) body.append(button('Check stream', () => output.refresh()));
    refreshMix();
  }
  render();
  return output;
}
