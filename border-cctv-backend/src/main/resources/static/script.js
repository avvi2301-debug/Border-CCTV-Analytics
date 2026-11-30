/**
 * ARGUS-BORDER | AI Video Analytics Platform for Borders
 * Pure Vanilla JavaScript Architecture (Zero Frameworks)
 * Author: Border CCTV Analytics Project Team
 */

(function () {
  'use strict';

  // =========================================================================
  // 1. DATA MODELS & SEED DATA (BORDER SURVEILLANCE DATASET)
  // =========================================================================

  const APP_STATE = {
    currentPage: 'dashboard',
    simulating: true,
    audioEnabled: false,
    showTripwires: true,
    showBoundingBoxes: true,
    selectedCameraForModal: null,
    activeAlertForModal: null,
    filterSeverity: 'all',
    filterAlertStatus: 'all',
    filterAlertQuery: '',
    filterCameraStatus: 'all',
    filterCameraQuery: '',
    filterLiveSector: 'all',
    chartInstances: {}
  };

  // Border CCTV Camera Fleet Inventory (Simulating 48 legacy cameras connected to Edge AI)
  let CAMERAS = [
    {
      id: 'CAM-01',
      name: 'North Fence Post 04',
      sector: 'Sector 1 - North Perimeter',
      type: 'Low-Light Starvis 4K',
      rtsp: 'rtsp://10.24.101.12:554/ch0/main',
      status: 'online',
      fps: 30,
      latency: '12ms',
      aiModel: 'YOLOv8-BorderNet',
      lastActive: 'Just now',
      breachActive: false,
      resolution: '3840x2160',
      category: 'fence',
      targets: [{ label: 'Person [96.4%]', x: 0.42, y: 0.55, w: 0.08, h: 0.22, alert: false }]
    },
    {
      id: 'CAM-02',
      name: 'River Delta Waterway',
      sector: 'Sector 2 - River Delta',
      type: 'FLIR Thermal Infrared',
      rtsp: 'rtsp://10.24.102.05:554/flir/ir0',
      status: 'online',
      fps: 25,
      latency: '14ms',
      aiModel: 'Thermal-FLIR-Anom v2',
      lastActive: 'Just now',
      breachActive: true,
      resolution: '1280x720 (FLIR)',
      category: 'thermal',
      targets: [
        { label: 'Heat Signature [38.2°C]', x: 0.62, y: 0.48, w: 0.07, h: 0.18, alert: true },
        { label: 'Infiltrator [94.1%]', x: 0.72, y: 0.52, w: 0.06, h: 0.16, alert: true }
      ]
    },
    {
      id: 'CAM-03',
      name: 'Checkpoint Bravo Lane 1',
      sector: 'Sector 3 - Checkpoint Bravo',
      type: 'Optical 4K Ultra-HD',
      rtsp: 'rtsp://10.24.103.18:554/anpr/feed',
      status: 'online',
      fps: 30,
      latency: '11ms',
      aiModel: 'Vehicle-ANPR-PlateNet',
      lastActive: '1m ago',
      breachActive: false,
      resolution: '3840x2160',
      category: 'optical',
      targets: [{ label: 'Vehicle: 4x4 Truck [91.8%]', x: 0.28, y: 0.42, w: 0.26, h: 0.28, alert: false }]
    },
    {
      id: 'CAM-04',
      name: 'East Valley Ridge PTZ',
      sector: 'Sector 4 - East Valley Ridge',
      type: 'PTZ 360 Long-Range',
      rtsp: 'rtsp://10.24.104.22:554/ptz/live',
      status: 'online',
      fps: 24,
      latency: '19ms',
      aiModel: 'DeepSORT-BorderTrack',
      lastActive: 'Just now',
      breachActive: false,
      resolution: '1920x1080',
      category: 'optical',
      targets: [{ label: 'Loitering Target [88.5%]', x: 0.50, y: 0.60, w: 0.06, h: 0.19, alert: false }]
    },
    {
      id: 'CAM-05',
      name: 'Buffer Zone Fence 09',
      sector: 'Sector 1 - North Perimeter',
      type: 'Optical 4K + Strain Wire',
      rtsp: 'rtsp://10.24.101.44:554/fence/cam9',
      status: 'online',
      fps: 30,
      latency: '15ms',
      aiModel: 'FenceVibe-AcousticAI',
      lastActive: 'Just now',
      breachActive: true,
      resolution: '3840x2160',
      category: 'fence',
      targets: [{ label: 'BREACH: Wire Cut [97.9%]', x: 0.35, y: 0.58, w: 0.12, h: 0.25, alert: true }]
    },
    {
      id: 'CAM-06',
      name: 'Forward Drone Relay Alpha',
      sector: 'Sector 2 - River Delta',
      type: 'FLIR Aerial Thermal Relay',
      rtsp: 'rtsp://10.24.106.01:554/drone/air',
      status: 'online',
      fps: 20,
      latency: '24ms',
      aiModel: 'Thermal-FLIR-Anom v2',
      lastActive: '2m ago',
      breachActive: false,
      resolution: '1920x1080',
      category: 'thermal',
      targets: [{ label: 'Thermal Anomaly [36.9°C]', x: 0.45, y: 0.38, w: 0.05, h: 0.12, alert: false }]
    },
    {
      id: 'CAM-07',
      name: 'Sector 3 Perimeter Gate',
      sector: 'Sector 3 - Checkpoint Bravo',
      type: 'Low-Light Starvis 4K',
      rtsp: 'rtsp://10.24.103.02:554/gate/h265',
      status: 'degraded',
      fps: 14,
      latency: '112ms',
      aiModel: 'YOLOv8-BorderNet',
      lastActive: '4m ago',
      breachActive: false,
      resolution: '2560x1440',
      category: 'optical',
      targets: []
    },
    {
      id: 'CAM-08',
      name: 'Ridge Outpost Solar Cam',
      sector: 'Sector 4 - East Valley Ridge',
      type: 'Optical 1080p Solar',
      rtsp: 'rtsp://10.24.104.99:554/solar/live',
      status: 'offline',
      fps: 0,
      latency: 'TIMEOUT',
      aiModel: 'YOLOv8-BorderNet',
      lastActive: '42m ago',
      breachActive: false,
      resolution: '1920x1080',
      category: 'fence',
      targets: []
    }
  ];

  // Incursion & Threat Alerts Dataset
  let ALERTS = [
    {
      id: 'ALT-9042',
      severity: 'Critical',
      camera: 'CAM-05',
      sector: 'Sector 1 - North Perimeter',
      eventType: 'Perimeter Wire Cut & Tampering',
      confidence: 97.9,
      timestamp: '2 mins ago',
      rawTime: new Date(Date.now() - 2 * 60000).toLocaleTimeString(),
      status: 'New',
      coords: '32°44\'18.4"N 74°51\'22.1"E',
      notes: 'Strain sensor vibration confirmed with visual bounding box of metallic tool.'
    },
    {
      id: 'ALT-9041',
      severity: 'Critical',
      camera: 'CAM-02',
      sector: 'Sector 2 - River Delta',
      eventType: 'Waterborne Infiltration Attempt',
      confidence: 96.4,
      timestamp: '11 mins ago',
      rawTime: new Date(Date.now() - 11 * 60000).toLocaleTimeString(),
      status: 'Investigating',
      coords: '32°42\'05.8"N 74°54\'40.3"E',
      notes: 'QRT Patrol Boat 02 dispatched to intercept heat signature.'
    },
    {
      id: 'ALT-9040',
      severity: 'High',
      camera: 'CAM-04',
      sector: 'Sector 4 - East Valley Ridge',
      eventType: 'Sustained Loitering near Zero Line',
      confidence: 89.2,
      timestamp: '28 mins ago',
      rawTime: new Date(Date.now() - 28 * 60000).toLocaleTimeString(),
      status: 'Investigating',
      coords: '32°46\'33.1"N 74°48\'12.5"E',
      notes: 'DeepSORT tracker flagged stationary dwell time exceeding 90 seconds.'
    },
    {
      id: 'ALT-9039',
      severity: 'High',
      camera: 'CAM-03',
      sector: 'Sector 3 - Checkpoint Bravo',
      eventType: 'Unregistered Heavy Vehicle Incursion',
      confidence: 92.5,
      timestamp: '46 mins ago',
      rawTime: new Date(Date.now() - 46 * 60000).toLocaleTimeString(),
      status: 'New',
      coords: '32°43\'19.0"N 74°50\'05.6"E',
      notes: 'Plate recognition failed blacklisted registry query. Barrier lowered.'
    },
    {
      id: 'ALT-9038',
      severity: 'Medium',
      camera: 'CAM-06',
      sector: 'Sector 2 - River Delta',
      eventType: 'Thermal Heat Anomaly (Dense Fog)',
      confidence: 84.1,
      timestamp: '1 hr ago',
      rawTime: new Date(Date.now() - 65 * 60000).toLocaleTimeString(),
      status: 'Resolved',
      coords: '32°41\'50.2"N 74°55\'10.0"E',
      notes: 'Verified as stray wild cattle wading in river shallows. Classified safe.'
    },
    {
      id: 'ALT-9037',
      severity: 'Low',
      camera: 'CAM-01',
      sector: 'Sector 1 - North Perimeter',
      eventType: 'Wildlife Proximity Filtered',
      confidence: 95.8,
      timestamp: '2 hrs ago',
      rawTime: new Date(Date.now() - 130 * 60000).toLocaleTimeString(),
      status: 'Resolved',
      coords: '32°44\'10.0"N 74°51\'30.0"E',
      notes: 'Desert fox detected near outer barbed fence. No alarm escalation.'
    },
    {
      id: 'ALT-9036',
      severity: 'Medium',
      camera: 'CAM-05',
      sector: 'Sector 1 - North Perimeter',
      eventType: 'Camera Lens Glare / Degraded Visibility',
      confidence: 88.0,
      timestamp: '3 hrs ago',
      rawTime: new Date(Date.now() - 190 * 60000).toLocaleTimeString(),
      status: 'Resolved',
      coords: '32°44\'22.0"N 74°51\'19.0"E',
      notes: 'Early morning sun flare compensated by dynamic HDR filter.'
    }
  ];

  // Active Incidents Board Dataset
  let INCIDENTS = [
    {
      code: 'INC-2026-084',
      title: 'River Delta Waterway Breach Attempt',
      sector: 'Sector 2 - River Delta (Post 14)',
      camera: 'CAM-02 & CAM-06',
      severity: 'Critical',
      status: 'QRT Dispatched',
      responseTime: '3m 12s',
      assignedTeam: 'Bravo QRT Patrol (Unit 4)',
      timeAgo: '14m ago',
      description: 'FLIR Thermal sensor detected 2 warm signatures swimming along river reeds under fog cover. Floodlights engaged; interception team in position.'
    },
    {
      code: 'INC-2026-083',
      title: 'North Fence Physical Tamper & Vibration',
      sector: 'Sector 1 - North Perimeter',
      camera: 'CAM-05',
      severity: 'Critical',
      status: 'Investigating',
      responseTime: '1m 45s',
      assignedTeam: 'Outpost Alpha Mobile Unit',
      timeAgo: '32m ago',
      description: 'Acoustic strain wave and optical bounding box identified wire cutter presence on perimeter fence. Drone deployed for aerial overwatch.'
    },
    {
      code: 'INC-2026-082',
      title: 'Suspicious Reconnaissance Vehicle Loitering',
      sector: 'Sector 3 - Checkpoint Bravo',
      camera: 'CAM-03',
      severity: 'High',
      status: 'Resolved',
      responseTime: '4m 30s',
      assignedTeam: 'Traffic Interdiction Post',
      timeAgo: '2h 15m ago',
      description: 'Vehicle parked on restricted access road for 8+ minutes. Occupants questioned by patrol; cleared after inspection.'
    }
  ];

  // Real-time threat feed items for dashboard
  let DASH_THREAT_FEED = [
    { title: 'CAM-05 Wire Cut Breach', desc: 'Perimeter vibration spike & wire cutting detected', severity: 'critical', time: '2m ago' },
    { title: 'CAM-02 Waterborne Target', desc: 'FLIR Thermal incursion detected at 38.2°C', severity: 'critical', time: '11m ago' },
    { title: 'CAM-04 Loitering Infiltration', desc: 'DeepSORT tracker flagged stationary dwell time > 90s', severity: 'high', time: '28m ago' },
    { title: 'CAM-03 ANPR Plate Scan', desc: 'Commercial vehicle classified near exclusion lane', severity: 'medium', time: '46m ago' },
    { title: 'CAM-01 Human Incursion Test', desc: 'Optical 4K classifier detected adult male at 42m range', severity: 'medium', time: '1h 10m ago' }
  ];

  // The UI remains a simulated CCTV/AI demo; these calls persist its core data in MySQL.
  const api = {
    async request(path, options = {}) {
      const response = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...options });
      if (!response.ok) throw new Error((await response.json().catch(() => ({}))).message || 'Could not save data');
      return response.status === 204 ? null : response.json();
    },
    cameraForUi(c) { return { id:c.cameraId, dbId:c.id, name:c.cameraName, sector:c.location || 'Unassigned Sector', type:'IP CCTV Camera', rtsp:c.streamUrl || '', status:(c.status || 'online').toLowerCase(), fps:30, latency:'15ms', aiModel:'YOLOv8-BorderNet', lastActive:'Just now', breachActive:false, resolution:'1920x1080', category:'optical', targets:[] }; },
    alertForUi(a) { return { id:`ALT-${a.id}`, dbId:a.id, severity:a.severity || 'Medium', camera:a.cameraId || 'Unknown', sector:'Database Alert', eventType:a.alertType || 'AI Detection', confidence:95, timestamp:'Saved in MySQL', rawTime:a.createdAt ? new Date(a.createdAt).toLocaleTimeString() : new Date().toLocaleTimeString(), status:a.status || 'New', coords:'Not recorded', notes:a.message || '' }; },
    incidentForUi(i) { return { code:`INC-${i.id}`, dbId:i.id, title:i.incidentType || 'Security Incident', sector:'Database Incident', camera:i.cameraId || 'Unknown', severity:i.severity || 'Medium', status:i.status || 'Open', responseTime:'Pending', assignedTeam:'SOC Operator', timeAgo:i.createdAt ? new Date(i.createdAt).toLocaleString() : 'Just now', description:i.description || '' }; },
    async load() {
      const [cameras, alerts, incidents] = await Promise.all([this.request('/api/cameras'), this.request('/api/alerts'), this.request('/api/incidents')]);
      if (cameras.length) CAMERAS = cameras.map(this.cameraForUi);
      if (alerts.length) ALERTS = alerts.map(this.alertForUi);
      if (incidents.length) INCIDENTS = incidents.map(this.incidentForUi);
    }
  };

  // =========================================================================
  // 2. AUDIO SYNTHESIZER (RADAR / SONAR TACTICAL PING)
  // =========================================================================
  let audioCtx = null;

  function playTacticalBeep(type) {
    if (!APP_STATE.audioEnabled) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      const now = audioCtx.currentTime;
      if (type === 'critical') {
        // High alert double-beep
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1760, now + 0.15);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        // Subtle sonar blip
        osc.type = 'sine';
        osc.frequency.setValueAtTime(960, now);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      }
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  // =========================================================================
  // 3. APPLICATION CONTROLLER
  // =========================================================================

  window.app = {
    // Navigation
    switchPage: function (pageId) {
      if (!pageId) pageId = 'dashboard';
      APP_STATE.currentPage = pageId;

      // Update Nav links
      document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('data-page') === pageId) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });

      // Update Page Views
      document.querySelectorAll('.page-view').forEach(view => {
        if (view.getAttribute('data-page-view') === pageId) {
          view.classList.add('active');
        } else {
          view.classList.remove('active');
        }
      });

      // Update Breadcrumb
      const titles = {
        'dashboard': 'Command Overview',
        'live-monitoring': 'Live Tactical Video Feeds',
        'ai-detection': 'AI Video Analytics Pipeline',
        'alerts': 'Border Security Alerts',
        'analytics': 'Threat & Event Analytics',
        'incidents': 'Incident & Patrol Case Files',
        'reports': 'Intelligence Shift Dossier',
        'camera-management': 'CCTV Camera Fleet Management',
        'settings': 'Platform & Hardware Configuration'
      };

      const titleEl = document.getElementById('currentPageTitle');
      if (titleEl) {
        titleEl.textContent = titles[pageId] || 'Dashboard';
      }

      // Re-trigger layout for canvas/charts when page becomes visible
      if (pageId === 'live-monitoring') {
        resizeCctvCanvases();
      } else if (pageId === 'analytics') {
        initAnalyticsCharts();
      } else if (pageId === 'dashboard') {
        initDashboardChart();
      }

      // Close mobile sidebar if open
      const sidebar = document.getElementById('sidebar');
      if (sidebar && sidebar.classList.contains('mobile-open')) {
        sidebar.classList.remove('mobile-open');
      }

      window.location.hash = pageId;
    },

    // Toggle Live Simulation
    toggleSimulation: function () {
      APP_STATE.simulating = !APP_STATE.simulating;
      const btn = document.getElementById('toggleSimBtn');
      const text = document.getElementById('simBtnText');
      if (btn && text) {
        if (APP_STATE.simulating) {
          btn.classList.remove('paused');
          text.textContent = 'SIMULATING';
          showToast('Live Simulation Active', 'Autonomous threat generator resumed for hackathon demonstration', 'info');
        } else {
          btn.classList.add('paused');
          text.textContent = 'PAUSED';
          showToast('Simulation Paused', 'AI threat generation paused', 'info');
        }
      }
    },

    // Audio Toggle
    toggleAudio: function () {
      APP_STATE.audioEnabled = !APP_STATE.audioEnabled;
      const btn = document.getElementById('audioToggleBtn');
      if (btn) {
        if (APP_STATE.audioEnabled) {
          btn.classList.add('text-neon-cyan');
          btn.style.borderColor = 'var(--neon-cyan)';
          playTacticalBeep('ping');
          showToast('Tactical Audio Enabled', 'Radar sonar ping will sound on incoming alerts', 'info');
        } else {
          btn.classList.remove('text-neon-cyan');
          btn.style.borderColor = '';
          showToast('Audio Muted', 'Audio alerts disabled', 'info');
        }
      }
    },

    // Camera Modal Inspection
    inspectCamera: function (camId) {
      const cam = CAMERAS.find(c => c.id === camId);
      if (!cam) return;
      APP_STATE.selectedCameraForModal = cam;

      const titleEl = document.getElementById('modalCamTitle');
      const statusBadge = document.getElementById('modalCamStatusBadge');
      const fpsEl = document.getElementById('modalCamFps');
      const telemetryList = document.getElementById('modalCamDetectionsList');

      if (titleEl) titleEl.textContent = `${cam.id}: ${cam.name} (${cam.sector})`;
      if (statusBadge) {
        statusBadge.textContent = cam.status.toUpperCase();
        statusBadge.className = cam.status === 'online' ? 'badge badge-success ml-2' : (cam.status === 'degraded' ? 'badge badge-warning ml-2' : 'badge badge-danger ml-2');
      }
      if (fpsEl) fpsEl.textContent = cam.fps;

      if (telemetryList) {
        telemetryList.innerHTML = cam.targets.length > 0
          ? cam.targets.map(t => `<div class="py-1 border-b border-subtle">
              <span class="${t.alert ? 'text-neon-red font-bold' : 'text-neon-green'}">&bull; ${t.label}</span>
              <span class="text-muted text-sm ml-2">[X: ${(t.x * 100).toFixed(1)}%, Y: ${(t.y * 100).toFixed(1)}%]</span>
            </div>`).join('')
          : '<div class="text-muted py-2">No anomalous targets detected in current frame. Sector perimeter secure.</div>';
      }

      openModal('cameraInspectModal');
    },

    // Alert Modal Triage
    inspectAlert: function (alertId) {
      const alert = ALERTS.find(a => a.id === alertId);
      if (!alert) return;
      APP_STATE.activeAlertForModal = alert;

      document.getElementById('modalAlertTitle').textContent = `Alert #${alert.id}: ${alert.eventType}`;
      const badge = document.getElementById('modalAlertSeverityBadge');
      if (badge) {
        badge.textContent = alert.severity.toUpperCase();
        badge.className = alert.severity === 'Critical' ? 'badge badge-danger' : (alert.severity === 'High' ? 'badge badge-warning' : 'badge badge-subtle');
      }
      document.getElementById('modalAlertCam').textContent = `${alert.camera} (${alert.sector})`;
      document.getElementById('modalAlertThreat').textContent = alert.eventType;
      document.getElementById('modalAlertConfidence').textContent = `${alert.confidence}% (Model Verified)`;
      document.getElementById('modalAlertStatus').textContent = alert.status;
      document.getElementById('modalAlertCoords').textContent = `GPS: ${alert.coords}`;
      document.getElementById('modalAlertStamp').textContent = `${alert.rawTime} IST`;
      document.getElementById('operatorActionNotes').value = alert.notes || '';

      openModal('alertDetailModal');
    },

    // Add Camera Modal
    openAddCameraModal: function () {
      openModal('addCameraModal');
    },

    closeAllModals: function () {
      document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
      APP_STATE.selectedCameraForModal = null;
      APP_STATE.activeAlertForModal = null;
    },

    handleSaveNewCamera: async function () {
      const name = document.getElementById('newCamName').value;
      const sector = document.getElementById('newCamSector').value;
      const type = document.getElementById('newCamType').value;
      const rtsp = document.getElementById('newCamRtsp').value;
      const aiModel = document.getElementById('newCamModel').value;

      const newId = `CAM-${(CAMERAS.length + 1).toString().padStart(2, '0')}`;
      const newCam = {
        id: newId,
        name: name,
        sector: sector,
        type: type,
        rtsp: rtsp,
        status: 'online',
        fps: 30,
        latency: '15ms',
        aiModel: aiModel,
        lastActive: 'Just now',
        breachActive: false,
        resolution: '1920x1080',
        category: type.toLowerCase().includes('thermal') ? 'thermal' : 'optical',
        targets: []
      };

      try {
        const saved = await api.request('/api/cameras', { method:'POST', body:JSON.stringify({ cameraId:newId, cameraName:name, location:sector, status:'online', streamUrl:rtsp }) });
        newCam.dbId = saved.id;
        CAMERAS.push(newCam);
      } catch (error) { showToast('Camera Not Saved', error.message, 'critical'); return; }
      this.closeAllModals();
      renderCameraFleetTable();
      renderLiveCctvCards();
      updateDashboardKpis();
      showToast('CCTV Stream Connected', `Successfully linked ${newId} (${name}) to Edge Inference Pipeline`, 'success');
    },

    // Triage status updates
    updateAlertStatus: async function (status) {
      if (!APP_STATE.activeAlertForModal) return;
      const alert = APP_STATE.activeAlertForModal;
      try { if (alert.dbId) await api.request(`/api/alerts/${alert.dbId}/status`, { method:'PATCH', body:JSON.stringify({status}) }); }
      catch (error) { showToast('Status Not Saved', error.message, 'critical'); return; }
      alert.status = status;
      alert.notes = document.getElementById('operatorActionNotes').value;

      renderAlertsTables();
      updateDashboardKpis();
      this.closeAllModals();
      showToast(`Alert #${alert.id} Updated`, `Marked status as "${status}"`, 'success');
    },

    // Simulated Quick Reaction Team (QRT) Dispatch
    simulateQrtDispatch: function () {
      playTacticalBeep('critical');
      showToast('PATROL DISPATCHED (QRT UNIT-2)', 'Automated radio dispatch sent to Sector 2 Riverine patrol boat via encrypted VHF', 'critical');
      // Create an incident card entry
      const newInc = {
        code: `INC-2026-${(INCIDENTS.length + 85).toString()}`,
        title: 'Operator Triggered Emergency Patrol Dispatch',
        sector: 'Sector 2 - River Delta',
        camera: 'CAM-02',
        severity: 'Critical',
        status: 'QRT En Route',
        responseTime: 'Pending',
        assignedTeam: 'QRT Mobile Interceptor 02',
        timeAgo: 'Just now',
        description: 'Manual operator escalation based on multi-camera AI correlation. Perimeter alarm floodlights activated.'
      };
      INCIDENTS.unshift(newInc);
      api.request('/api/incidents', { method:'POST', body:JSON.stringify({cameraId:'CAM-02', incidentType:newInc.title, description:newInc.description, severity:newInc.severity, status:newInc.status}) }).then(saved => { newInc.dbId=saved.id; }).catch(() => showToast('Incident save failed', 'Demo card is visible but could not be stored.', 'critical'));
      renderIncidentsBoard();
    },

    // Camera Fleet Bulk Ping
    simulateCameraPing: function () {
      showToast('Fleet Diagnostic Running', 'Broadcasting ICMP & RTSP heartbeat pings across 48 cameras...', 'info');
      setTimeout(() => {
        showToast('Fleet Diagnostic Complete', '45/48 streams responsive. CAM-08 unresponsive on solar relay.', 'success');
      }, 1200);
    },

    // PTZ Simulation
    simulatePtz: function (dir) {
      showToast('PTZ Command Sent', `Pan/Tilt/Zoom [${dir.toUpperCase()}] dispatched to camera motor controller`, 'info');
    },

    openNewIncidentModal: function () {
      showToast('Incident Logging', 'Incident report creator initialized', 'info');
    }
  };

  // =========================================================================
  // 4. CANVAS VIDEO SIMULATOR FOR BORDER CAMERAS
  // =========================================================================

  // Internal state for simulation canvas rendering
  let canvasTick = 0;
  const canvasInstances = {};

  function initCctvCanvas(camId, canvas) {
    if (!canvas) return;
    canvasInstances[camId] = {
      canvas: canvas,
      ctx: canvas.getContext('2d'),
      targetX: 0.3 + Math.random() * 0.4,
      targetY: 0.45 + Math.random() * 0.2,
      targetDx: (Math.random() - 0.5) * 0.002,
      targetDy: (Math.random() - 0.5) * 0.001
    };
  }

  function renderSimulationFrame() {
    canvasTick++;

    // Render each camera card in the grid
    CAMERAS.slice(0, 6).forEach(cam => {
      const inst = canvasInstances[cam.id];
      if (!inst) return;
      const { canvas, ctx } = inst;
      const w = canvas.width;
      const h = canvas.height;

      // Clear frame
      ctx.clearRect(0, 0, w, h);

      // Distinct background depending on camera type:
      if (cam.category === 'thermal') {
        // FLIR Thermal False-Color Palette (Deep indigo/purple background with warm spots)
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#0a0826');
        grad.addColorStop(0.5, '#19154a');
        grad.addColorStop(0.7, '#2a1a5e');
        grad.addColorStop(1, '#0e0b30');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Thermal river / terrain contour
        ctx.fillStyle = '#1c1554';
        ctx.beginPath();
        ctx.moveTo(0, h * 0.6);
        ctx.bezierCurveTo(w * 0.3, h * 0.55, w * 0.7, h * 0.68, w, h * 0.62);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.fill();

        // Thermal Horizon Line
        ctx.strokeStyle = '#432c81';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.55);
        ctx.lineTo(w, h * 0.55);
        ctx.stroke();

      } else {
        // Optical / Low-Light Starvis Border Scene
        // Night sky / horizon
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, '#030712');
        skyGrad.addColorStop(0.5, '#0b1329');
        skyGrad.addColorStop(0.65, '#111827');
        skyGrad.addColorStop(1, '#080d1a');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);

        // Distant hills / mountains
        ctx.fillStyle = '#060d1f';
        ctx.beginPath();
        ctx.moveTo(0, h * 0.5);
        ctx.lineTo(w * 0.25, h * 0.42);
        ctx.lineTo(w * 0.55, h * 0.48);
        ctx.lineTo(w * 0.85, h * 0.39);
        ctx.lineTo(w, h * 0.46);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.fill();

        // Border Perimeter Fence Line (Barbed wire posts)
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
        const fenceY = h * 0.68;
        ctx.beginPath();
        ctx.moveTo(0, fenceY);
        ctx.lineTo(w, fenceY);
        ctx.moveTo(0, fenceY - 12);
        ctx.lineTo(w, fenceY - 12);
        ctx.moveTo(0, fenceY - 24);
        ctx.lineTo(w, fenceY - 24);
        ctx.stroke();

        // Fence vertical posts
        for (let x = 20; x < w; x += 45) {
          ctx.beginPath();
          ctx.moveTo(x, fenceY + 15);
          ctx.lineTo(x, fenceY - 30);
          ctx.stroke();
        }

        // Watchtower silhouette on distant ridge
        ctx.fillStyle = '#0a1024';
        ctx.fillRect(w * 0.82, h * 0.32, 18, 38);
        ctx.fillRect(w * 0.80, h * 0.30, 22, 6);
      }

      // 1. Virtual Geofence Tripwire Line
      if (APP_STATE.showTripwires) {
        ctx.save();
        ctx.strokeStyle = cam.breachActive ? '#ff3860' : '#00d2ff';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        const tripY = h * 0.65;
        ctx.beginPath();
        ctx.moveTo(0, tripY);
        ctx.lineTo(w, tripY);
        ctx.stroke();

        // Tripwire label
        ctx.font = '10px "JetBrains Mono"';
        ctx.fillStyle = cam.breachActive ? '#ff3860' : '#00d2ff';
        ctx.fillText(`AI GEOFENCE TRIPWIRE: ${cam.breachActive ? 'BREACHED' : 'SECURE'}`, 15, tripY - 6);
        ctx.restore();
      }

      // 2. Simulated Moving Targets & Dynamic AI Bounding Boxes
      if (APP_STATE.showBoundingBoxes && cam.targets && cam.targets.length > 0) {
        cam.targets.forEach((target, idx) => {
          // Subtle target wandering
          target.x += Math.sin((canvasTick + idx * 40) * 0.02) * 0.0008;
          target.y += Math.cos((canvasTick + idx * 40) * 0.015) * 0.0004;

          // Clamp
          target.x = Math.max(0.1, Math.min(0.85, target.x));
          target.y = Math.max(0.35, Math.min(0.75, target.y));

          const bx = target.x * w;
          const by = target.y * h;
          const bw = target.w * w;
          const bh = target.h * h;

          // Render simulated physical human/vehicle entity
          if (cam.category === 'thermal') {
            // Thermal false-color body glow (Yellow / White heat center)
            const heatGrad = ctx.createRadialGradient(bx + bw / 2, by + bh / 2, 2, bx + bw / 2, by + bh / 2, bw);
            heatGrad.addColorStop(0, '#ffffff');
            heatGrad.addColorStop(0.3, '#ffcc00');
            heatGrad.addColorStop(0.6, '#ff3300');
            heatGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = heatGrad;
            ctx.beginPath();
            ctx.ellipse(bx + bw / 2, by + bh / 2, bw * 0.7, bh * 0.45, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Silhouette figure
            ctx.fillStyle = '#020617';
            ctx.beginPath();
            ctx.arc(bx + bw / 2, by + bh * 0.2, bw * 0.25, 0, Math.PI * 2); // head
            ctx.fillRect(bx + bw * 0.25, by + bh * 0.25, bw * 0.5, bh * 0.5); // torso
            ctx.fillRect(bx + bw * 0.28, by + bh * 0.75, bw * 0.18, bh * 0.25); // leg L
            ctx.fillRect(bx + bw * 0.54, by + bh * 0.75, bw * 0.18, bh * 0.25); // leg R
            ctx.fill();
          }

          // AI Bounding Box Frame
          const isAlert = target.alert || cam.breachActive;
          const boxColor = isAlert ? '#ff3860' : '#00ff9d';

          ctx.strokeStyle = boxColor;
          ctx.lineWidth = isAlert ? 2 : 1.5;
          ctx.strokeRect(bx, by, bw, bh);

          // Bounding Box Corner Brackets
          const cLen = 6;
          ctx.beginPath();
          // Top Left
          ctx.moveTo(bx, by + cLen); ctx.lineTo(bx, by); ctx.lineTo(bx + cLen, by);
          // Top Right
          ctx.moveTo(bx + bw - cLen, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + cLen);
          // Bottom Left
          ctx.moveTo(bx, by + bh - cLen); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + cLen, by + bh);
          // Bottom Right
          ctx.moveTo(bx + bw - cLen, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + bh - cLen);
          ctx.stroke();

          // AI Tag Label Banner
          ctx.fillStyle = isAlert ? 'rgba(255, 56, 96, 0.9)' : 'rgba(0, 255, 157, 0.85)';
          ctx.fillRect(bx, by - 18, Math.max(bw, 110), 18);

          ctx.font = 'bold 9.5px "JetBrains Mono"';
          ctx.fillStyle = '#060a14';
          ctx.fillText(target.label, bx + 4, by - 5);
        });
      }

      // 3. Tactical Reticle / Crosshair in center
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      const cx = w / 2;
      const cy = h / 2;
      ctx.beginPath();
      ctx.moveTo(cx - 15, cy); ctx.lineTo(cx - 5, cy);
      ctx.moveTo(cx + 5, cy);  ctx.lineTo(cx + 15, cy);
      ctx.moveTo(cx, cy - 15); ctx.lineTo(cx, cy - 5);
      ctx.moveTo(cx, cy + 5);  ctx.lineTo(cx, cy + 15);
      ctx.stroke();

      // 4. Modal inspection mirror canvas
      if (APP_STATE.selectedCameraForModal && APP_STATE.selectedCameraForModal.id === cam.id) {
        const modalCanvas = document.getElementById('modalCameraCanvas');
        if (modalCanvas) {
          const mCtx = modalCanvas.getContext('2d');
          mCtx.drawImage(canvas, 0, 0, modalCanvas.width, modalCanvas.height);
        }
      }
    });

    requestAnimationFrame(renderSimulationFrame);
  }

  function resizeCctvCanvases() {
    CAMERAS.slice(0, 6).forEach(cam => {
      const canvas = document.getElementById(`cctvCanvas_${cam.id}`);
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && (canvas.width !== rect.width || canvas.height !== rect.height)) {
          canvas.width = rect.width;
          canvas.height = rect.height;
        }
      }
    });
  }

  // =========================================================================
  // 5. VIEW RENDERERS (POPULATING DOM WITH DATA)
  // =========================================================================

  // A. Render Live CCTV Grid Cards
  function renderLiveCctvCards() {
    const grid = document.getElementById('cctvGrid');
    if (!grid) return;

    let filtered = CAMERAS.slice(0, 6);
    if (APP_STATE.filterLiveSector !== 'all') {
      filtered = filtered.filter(c => c.category === APP_STATE.filterLiveSector);
    }

    grid.innerHTML = filtered.map(cam => `
      <div class="cctv-card ${cam.breachActive ? 'has-breach' : ''}" id="card_${cam.id}">
        <div class="cctv-card-header">
          <div class="cctv-card-title">
            <span class="status-indicator-dot ${cam.status === 'online' ? 'pulse' : ''}" style="background-color: ${cam.status === 'online' ? 'var(--neon-green)' : (cam.status === 'degraded' ? 'var(--neon-amber)' : 'var(--neon-red)')}"></span>
            <span class="cctv-id-badge">${cam.id}</span>
            <span class="cctv-name">${cam.name}</span>
          </div>
          <div class="cctv-actions">
            <button class="icon-btn" title="Full Inspection Modal" onclick="app.inspectCamera('${cam.id}')">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
            </button>
          </div>
        </div>

        <div class="cctv-viewport" onclick="app.inspectCamera('${cam.id}')" style="cursor: pointer;">
          <canvas id="cctvCanvas_${cam.id}" width="480" height="270"></canvas>
          
          <div class="cctv-hud-top">
            <div class="hud-rec-pill">
              <span class="hud-rec-dot"></span>
              <span>LIVE [RTSP]</span>
            </div>
            <div class="hud-stream-info">
              <span>${cam.fps} FPS | ${cam.latency}</span>
            </div>
          </div>

          <div class="cctv-hud-bottom">
            <span class="hud-ai-pill ${cam.breachActive ? 'danger' : ''}">
              ${cam.breachActive ? 'ALARM: BREACH DETECTED' : `AI: ${cam.aiModel}`}
            </span>
            <span class="hud-stream-info">${cam.sector.split('-')[0]}</span>
          </div>
        </div>

        <div class="cctv-card-footer">
          <div class="detection-meta-info">
            <span>Targets: <strong>${cam.targets.length}</strong> | Optics: ${cam.type}</span>
          </div>
          <button class="btn btn-sm btn-secondary" onclick="app.inspectCamera('${cam.id}')">Inspect Feed</button>
        </div>
      </div>
    `).join('');

    // Attach canvases to animation loop
    filtered.forEach(cam => {
      const canvas = document.getElementById(`cctvCanvas_${cam.id}`);
      if (canvas) {
        initCctvCanvas(cam.id, canvas);
      }
    });

    resizeCctvCanvases();
  }

  // B. Render Dashboard Recent Alerts & Threat Feed
  function renderDashboardViews() {
    // Recent Alerts Table
    const tbody = document.getElementById('dashRecentAlertsTableBody');
    if (tbody) {
      const recent = ALERTS.slice(0, 5);
      tbody.innerHTML = recent.map(alert => `
        <tr>
          <td>
            <span class="badge ${alert.severity === 'Critical' ? 'badge-danger' : (alert.severity === 'High' ? 'badge-warning' : 'badge-subtle')}">
              ${alert.severity.toUpperCase()}
            </span>
          </td>
          <td><strong>${alert.camera}</strong> <span class="text-muted text-sm">(${alert.sector})</span></td>
          <td>${alert.eventType}</td>
          <td><span class="text-neon-cyan font-mono font-bold">${alert.confidence}%</span></td>
          <td class="font-mono text-sm">${alert.timestamp}</td>
          <td>
            <span class="badge ${alert.status === 'New' ? 'badge-danger' : (alert.status === 'Investigating' ? 'badge-warning' : 'badge-success')}">
              ${alert.status}
            </span>
          </td>
          <td>
            <button class="btn btn-sm btn-secondary" onclick="app.inspectAlert('${alert.id}')">Triage</button>
          </td>
        </tr>
      `).join('');
    }

    // Threat Feed Ticker
    const threatFeedEl = document.getElementById('dashThreatFeed');
    if (threatFeedEl) {
      threatFeedEl.innerHTML = DASH_THREAT_FEED.map(t => `
        <div class="threat-feed-item ${t.severity}">
          <div class="threat-icon">&bull;</div>
          <div class="threat-details">
            <div class="threat-header-row">
              <span class="threat-title">${t.title}</span>
              <span class="threat-time">${t.time}</span>
            </div>
            <p class="threat-desc">${t.desc}</p>
          </div>
        </div>
      `).join('');
    }
  }

  // C. Render Alerts Management Page Table & Stats
  function renderAlertsTables() {
    let filtered = [...ALERTS];

    // Filter Severity
    if (APP_STATE.filterSeverity !== 'all') {
      filtered = filtered.filter(a => a.severity === APP_STATE.filterSeverity);
    }

    // Filter Status
    if (APP_STATE.filterAlertStatus !== 'all') {
      filtered = filtered.filter(a => a.status === APP_STATE.filterAlertStatus);
    }

    // Filter Query
    if (APP_STATE.filterAlertQuery) {
      const q = APP_STATE.filterAlertQuery.toLowerCase();
      filtered = filtered.filter(a =>
        a.camera.toLowerCase().includes(q) ||
        a.sector.toLowerCase().includes(q) ||
        a.eventType.toLowerCase().includes(q)
      );
    }

    // Counters
    document.getElementById('countAllAlerts').textContent = ALERTS.length;
    document.getElementById('countCriticalAlerts').textContent = ALERTS.filter(a => a.severity === 'Critical').length;
    document.getElementById('countHighAlerts').textContent = ALERTS.filter(a => a.severity === 'High').length;
    document.getElementById('countMediumAlerts').textContent = ALERTS.filter(a => a.severity === 'Medium').length;
    document.getElementById('countLowAlerts').textContent = ALERTS.filter(a => a.severity === 'Low').length;

    const tbody = document.getElementById('fullAlertsTableBody');
    if (tbody) {
      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">No alerts match the selected filter criteria.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(a => `
          <tr>
            <td>
              <span class="badge ${a.severity === 'Critical' ? 'badge-danger' : (a.severity === 'High' ? 'badge-warning' : 'badge-subtle')}">
                ${a.severity.toUpperCase()}
              </span>
            </td>
            <td><strong>${a.camera}</strong> <span class="text-muted text-sm">${a.sector}</span></td>
            <td>${a.eventType}</td>
            <td><span class="text-neon-cyan font-mono font-bold">${a.confidence}%</span></td>
            <td class="font-mono text-sm">${a.rawTime} <span class="text-muted">(${a.timestamp})</span></td>
            <td>
              <span class="badge ${a.status === 'New' ? 'badge-danger' : (a.status === 'Investigating' ? 'badge-warning' : 'badge-success')}">
                ${a.status}
              </span>
            </td>
            <td>
              <button class="btn btn-sm btn-secondary" onclick="app.inspectAlert('${a.id}')">Inspect</button>
            </td>
          </tr>
        `).join('');
      }
    }
  }

  // D. Render Camera Management Page Fleet Table
  function renderCameraFleetTable() {
    let filtered = [...CAMERAS];
    if (APP_STATE.filterCameraStatus !== 'all') {
      filtered = filtered.filter(c => c.status === APP_STATE.filterCameraStatus);
    }
    if (APP_STATE.filterCameraQuery) {
      const q = APP_STATE.filterCameraQuery.toLowerCase();
      filtered = filtered.filter(c =>
        c.id.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q) ||
        c.rtsp.toLowerCase().includes(q)
      );
    }

    const tbody = document.getElementById('cameraFleetTableBody');
    if (tbody) {
      tbody.innerHTML = filtered.map(cam => `
        <tr>
          <td><strong class="text-neon-cyan font-mono">${cam.id}</strong></td>
          <td>
            <div><strong>${cam.name}</strong></div>
            <span class="text-muted text-sm">${cam.sector}</span>
          </td>
          <td>${cam.type} <div class="text-muted text-sm font-mono">${cam.resolution}</div></td>
          <td class="font-mono text-sm">${cam.rtsp}</td>
          <td>
            <span class="badge ${cam.status === 'online' ? 'badge-success' : (cam.status === 'degraded' ? 'badge-warning' : 'badge-danger')}">
              ${cam.status.toUpperCase()}
            </span>
          </td>
          <td><span class="badge badge-subtle">${cam.aiModel}</span></td>
          <td class="font-mono text-sm">${cam.lastActive}</td>
          <td>
            <button class="btn btn-sm btn-secondary" onclick="app.inspectCamera('${cam.id}')">View</button>
          </td>
        </tr>
      `).join('');
    }
  }

  // E. Render Incidents Board
  function renderIncidentsBoard() {
    const board = document.getElementById('incidentsBoard');
    if (!board) return;
    board.innerHTML = INCIDENTS.map(inc => `
      <div class="incident-card ${inc.severity.toLowerCase()}">
        <div class="incident-header">
          <span class="incident-code">${inc.code}</span>
          <span class="incident-time">${inc.timeAgo}</span>
        </div>
        <h3 class="incident-title">${inc.title}</h3>
        <p class="incident-desc">${inc.description}</p>
        
        <div class="incident-meta-grid">
          <div><span class="text-muted">SECTOR:</span> ${inc.sector}</div>
          <div><span class="text-muted">CAMERAS:</span> ${inc.camera}</div>
          <div><span class="text-muted">ASSIGNED:</span> ${inc.assignedTeam}</div>
          <div><span class="text-muted">RESP TIME:</span> <span class="text-neon-green">${inc.responseTime}</span></div>
        </div>

        <div class="incident-footer">
          <span class="badge ${inc.severity === 'Critical' ? 'badge-danger' : 'badge-warning'}">${inc.severity}</span>
          <button class="btn btn-sm btn-secondary" onclick="showToast('Patrol Comms Opened', 'Connecting to VHF tactical net for ${inc.assignedTeam}...', 'info')">Radio Net</button>
        </div>
      </div>
    `).join('');
  }

  // Update KPI counters
  function updateDashboardKpis() {
    const totalEl = document.getElementById('kpiTotalCameras');
    const onlineEl = document.getElementById('kpiOnlineCameras');
    const alertsEl = document.getElementById('kpiActiveAlerts');
    const navAlertBadge = document.getElementById('activeAlertsNavBadge');

    const total = CAMERAS.length;
    const online = CAMERAS.filter(c => c.status === 'online').length;
    const activeAlerts = ALERTS.filter(a => a.status !== 'Resolved').length;

    if (totalEl) totalEl.textContent = total;
    if (onlineEl) onlineEl.textContent = online;
    if (alertsEl) alertsEl.textContent = activeAlerts;
    if (navAlertBadge) navAlertBadge.textContent = activeAlerts;
  }

  // =========================================================================
  // 6. CHART.JS INTEGRATION (HIGH QUALITY SOC TACTICAL CHARTS)
  // =========================================================================

  function initDashboardChart() {
    const ctx = document.getElementById('dashEventsTimelineChart');
    if (!ctx) return;

    if (APP_STATE.chartInstances['dashTimeline']) {
      APP_STATE.chartInstances['dashTimeline'].destroy();
    }

    if (typeof Chart === 'undefined') {
      renderCanvasFallbackChart(ctx);
      return;
    }

    APP_STATE.chartInstances['dashTimeline'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
        datasets: [
          {
            label: 'Night Thermal Detections',
            data: [18, 29, 38, 14, 4, 2, 1, 3, 5, 12, 22, 31],
            borderColor: '#ff3860',
            backgroundColor: 'rgba(255, 56, 96, 0.15)',
            fill: true,
            tension: 0.35,
            borderWidth: 2,
            pointBackgroundColor: '#ff3860',
            pointRadius: 3
          },
          {
            label: 'Optical 4K Incursions',
            data: [4, 6, 8, 12, 19, 24, 22, 18, 15, 11, 7, 5],
            borderColor: '#00d2ff',
            backgroundColor: 'rgba(0, 210, 255, 0.1)',
            fill: true,
            tension: 0.35,
            borderWidth: 2,
            pointBackgroundColor: '#00d2ff',
            pointRadius: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: '#94a3b8', font: { family: 'Plus Jakarta Sans', size: 11 } }
          },
          tooltip: {
            backgroundColor: '#0f172a',
            borderColor: '#38bdf8',
            borderWidth: 1,
            titleFont: { family: 'JetBrains Mono' }
          }
        },
        scales: {
          x: {
            grid: { color: '#1e293b' },
            ticks: { color: '#64748b', font: { family: 'JetBrains Mono', size: 10 } }
          },
          y: {
            grid: { color: '#1e293b' },
            ticks: { color: '#64748b', font: { family: 'JetBrains Mono', size: 10 } }
          }
        }
      }
    });
  }

  function initAnalyticsCharts() {
    if (typeof Chart === 'undefined') return;

    // 1. Events Over Time
    const ctx1 = document.getElementById('chartEventsOverTime');
    if (ctx1 && !APP_STATE.chartInstances['analyticsOverTime']) {
      APP_STATE.chartInstances['analyticsOverTime'] = new Chart(ctx1, {
        type: 'line',
        data: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [
            {
              label: 'Perimeter Incursions',
              data: [12, 19, 8, 22, 28, 35, 24],
              borderColor: '#00ff9d',
              backgroundColor: 'rgba(0, 255, 157, 0.1)',
              fill: true,
              tension: 0.3
            },
            {
              label: 'False Alarms Suppressed',
              data: [45, 52, 38, 48, 60, 72, 58],
              borderColor: '#64748b',
              borderDash: [5, 5],
              tension: 0.3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: '#94a3b8' } } },
          scales: {
            x: { grid: { color: '#1e293b' }, ticks: { color: '#94a3b8' } },
            y: { grid: { color: '#1e293b' }, ticks: { color: '#94a3b8' } }
          }
        }
      });
    }

    // 2. Events by Category
    const ctx2 = document.getElementById('chartEventsByCategory');
    if (ctx2 && !APP_STATE.chartInstances['analyticsCategory']) {
      APP_STATE.chartInstances['analyticsCategory'] = new Chart(ctx2, {
        type: 'doughnut',
        data: {
          labels: ['Perimeter Fence Breach', 'Thermal Body Anomaly', 'Vehicle Loitering', 'Acoustic Tamper', 'Fauna Suppressed'],
          datasets: [{
            data: [38, 27, 18, 11, 45],
            backgroundColor: ['#ff3860', '#f59e0b', '#00d2ff', '#a855f7', '#334155'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'right', labels: { color: '#94a3b8', font: { size: 11 } } } }
        }
      });
    }

    // 3. Events by Camera / Sector
    const ctx3 = document.getElementById('chartEventsByCamera');
    if (ctx3 && !APP_STATE.chartInstances['analyticsCamera']) {
      APP_STATE.chartInstances['analyticsCamera'] = new Chart(ctx3, {
        type: 'bar',
        data: {
          labels: ['Sector 2 River Delta', 'Sector 1 North Fence', 'Sector 4 Valley Ridge', 'Sector 3 Checkpoint'],
          datasets: [{
            label: 'Threat Incidents',
            data: [42, 31, 23, 14],
            backgroundColor: '#00d2ff',
            borderRadius: 4
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: '#1e293b' }, ticks: { color: '#94a3b8' } },
            y: { grid: { color: '#1e293b' }, ticks: { color: '#94a3b8' } }
          }
        }
      });
    }

    // 4. Alert Severity
    const ctx4 = document.getElementById('chartAlertSeverity');
    if (ctx4 && !APP_STATE.chartInstances['analyticsSeverity']) {
      APP_STATE.chartInstances['analyticsSeverity'] = new Chart(ctx4, {
        type: 'bar',
        data: {
          labels: ['Critical', 'High', 'Medium', 'Low'],
          datasets: [{
            label: 'Alert Volume',
            data: [12, 28, 45, 60],
            backgroundColor: ['#ff3860', '#f59e0b', '#00d2ff', '#10b981'],
            borderRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: '#1e293b' }, ticks: { color: '#94a3b8' } },
            y: { grid: { color: '#1e293b' }, ticks: { color: '#94a3b8' } }
          }
        }
      });
    }
  }

  // Graceful offline fallback chart if CDN fails
  function renderCanvasFallbackChart(canvas) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width = canvas.parentElement.clientWidth;
    const h = canvas.height = 260;
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const points = [15, 28, 35, 18, 12, 24, 30, 20, 16, 28];
    points.forEach((p, i) => {
      const x = (w / (points.length - 1)) * i;
      const y = h - (p / 40) * (h - 40) - 20;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = '11px "JetBrains Mono"';
    ctx.fillText('Live Ingest Stream Frequency (Fallback Canvas Renderer)', 10, 20);
  }

  // =========================================================================
  // 7. REAL-TIME SIMULATION TICKER (HACKATHON DEMO ENGINE)
  // =========================================================================

  // Periodically creates simulated events to show judges live responsiveness
  function startSimulationTicker() {
    setInterval(() => {
      if (!APP_STATE.simulating) return;

      // 1 in 3 chance every 10 seconds to generate a simulated alert
      if (Math.random() < 0.35) {
        generateSimulatedThreatEvent();
      }

      // Increment total processed events counter
      const todayEl = document.getElementById('kpiTodayEvents');
      if (todayEl) {
        const val = parseInt(todayEl.textContent, 10) || 342;
        todayEl.textContent = val + 1;
      }
    }, 9000);
  }

  function generateSimulatedThreatEvent() {
    const templates = [
      { cam: 'CAM-02', sector: 'Sector 2 - River Delta', type: 'FLIR Thermal Heat Spike', sev: 'Critical', conf: 96.2 },
      { cam: 'CAM-05', sector: 'Sector 1 - North Perimeter', type: 'Acoustic Fence Tampering', sev: 'Critical', conf: 98.1 },
      { cam: 'CAM-01', sector: 'Sector 1 - North Perimeter', type: 'Human Geofence Incursion', sev: 'High', conf: 92.4 },
      { cam: 'CAM-04', sector: 'Sector 4 - East Valley Ridge', type: 'Loitering Suspicious Figure', sev: 'High', conf: 88.7 },
      { cam: 'CAM-03', sector: 'Sector 3 - Checkpoint Bravo', type: 'ANPR Blacklisted Plate Hit', sev: 'Medium', conf: 91.0 }
    ];

    const pick = templates[Math.floor(Math.random() * templates.length)];
    const id = `ALT-${Math.floor(1000 + Math.random() * 9000)}`;

    const newAlert = {
      id: id,
      severity: pick.sev,
      camera: pick.cam,
      sector: pick.sector,
      eventType: pick.type,
      confidence: pick.conf,
      timestamp: 'Just now',
      rawTime: new Date().toLocaleTimeString(),
      status: 'New',
      coords: '32°43\'12.4"N 74°52\'10.5"E',
      notes: 'Automated AI incursion trigger via RTSP edge pipeline.'
    };

    ALERTS.unshift(newAlert);
    api.request('/api/alerts', { method:'POST', body:JSON.stringify({cameraId:pick.cam, alertType:pick.type, severity:pick.sev, message:newAlert.notes, status:'New'}) })
      .then(saved => { newAlert.dbId = saved.id; newAlert.id = `ALT-${saved.id}`; renderAlertsTables(); })
      .catch(() => showToast('Database Save Failed', 'The simulated alert remains on screen but was not saved.', 'critical'));
    if (ALERTS.length > 25) ALERTS.pop();

    // Add to threat feed ticker
    DASH_THREAT_FEED.unshift({
      title: `${pick.cam} ${pick.type}`,
      desc: `Confidence ${pick.conf}% on ${pick.sector}`,
      severity: pick.sev.toLowerCase(),
      time: 'Just now'
    });
    if (DASH_THREAT_FEED.length > 8) DASH_THREAT_FEED.pop();

    // Toggle camera breach state
    const camObj = CAMERAS.find(c => c.id === pick.cam);
    if (camObj) {
      camObj.breachActive = true;
      setTimeout(() => { camObj.breachActive = false; }, 14000);
    }

    // Refresh UI
    updateDashboardKpis();
    renderDashboardViews();
    renderAlertsTables();
    playTacticalBeep(pick.sev.toLowerCase());

    // Show tactical toast
    showToast(`NEW ${pick.sev.toUpperCase()} INTRUSION`, `${pick.cam} [${pick.type}] - Confidence: ${pick.conf}%`, pick.sev.toLowerCase());
  }

  // =========================================================================
  // 8. TOAST NOTIFICATIONS & MODALS HELPER
  // =========================================================================

  function showToast(title, msg, type) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `tactical-toast ${type || 'info'}`;
    toast.innerHTML = `
      <div class="toast-icon">!</div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-msg">${msg}</div>
        <div class="toast-time">${new Date().toLocaleTimeString()}</div>
      </div>
    `;

    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 4500);
  }

  function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('open');
  }

  // Real-time Topbar Clock
  function startClock() {
    const clockEl = document.getElementById('clockTime');
    if (!clockEl) return;
    function tick() {
      const now = new Date();
      clockEl.textContent = now.toTimeString().split(' ')[0];
    }
    tick();
    setInterval(tick, 1000);
  }

  // =========================================================================
  // 9. EVENT LISTENERS INITIALIZATION
  // =========================================================================

  document.addEventListener('DOMContentLoaded', async () => {
    try { await api.load(); }
    catch (error) { showToast('Offline Demo Mode', 'Backend is unavailable; using local demo data.', 'info'); }
    // 1. Initial renders
    renderLiveCctvCards();
    renderDashboardViews();
    renderAlertsTables();
    renderCameraFleetTable();
    renderIncidentsBoard();
    updateDashboardKpis();
    startClock();
    startSimulationTicker();
    requestAnimationFrame(renderSimulationFrame);

    // Initial Dashboard Chart
    setTimeout(() => {
      initDashboardChart();
    }, 200);

    // 2. Hash routing & Nav Links
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.getAttribute('data-page');
        window.app.switchPage(page);
      });
    });

    // Check initial hash
    if (window.location.hash) {
      const initialPage = window.location.hash.replace('#', '');
      window.app.switchPage(initialPage);
    }

    // 3. Sidebar Collapse Toggle
    const collapseBtn = document.getElementById('sidebarCollapseBtn');
    const sidebar = document.getElementById('sidebar');
    if (collapseBtn && sidebar) {
      collapseBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
      });
    }

    // Mobile Menu Toggle
    const mobileBtn = document.getElementById('mobileMenuToggle');
    if (mobileBtn && sidebar) {
      mobileBtn.addEventListener('click', () => {
        sidebar.classList.toggle('mobile-open');
      });
    }

    // 4. Topbar Action Buttons
    const simBtn = document.getElementById('toggleSimBtn');
    if (simBtn) simBtn.addEventListener('click', () => window.app.toggleSimulation());

    const audioBtn = document.getElementById('audioToggleBtn');
    if (audioBtn) audioBtn.addEventListener('click', () => window.app.toggleAudio());

    // 5. Modal Close Handlers (Buttons & Backdrop & Escape)
    document.querySelectorAll('.modal-close-btn').forEach(btn => {
      btn.addEventListener('click', () => window.app.closeAllModals());
    });

    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) window.app.closeAllModals();
      });
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') window.app.closeAllModals();
    });

    // 6. Live Monitoring Feed Filters
    document.querySelectorAll('.feed-filter-group .filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.feed-filter-group .filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        APP_STATE.filterLiveSector = chip.getAttribute('data-sector');
        renderLiveCctvCards();
      });
    });

    const toggleTripwireBtn = document.getElementById('toggleAllTripwiresBtn');
    if (toggleTripwireBtn) {
      toggleTripwireBtn.addEventListener('click', () => {
        APP_STATE.showTripwires = !APP_STATE.showTripwires;
        toggleTripwireBtn.textContent = APP_STATE.showTripwires ? 'Hide Tripwires' : 'Show Tripwires';
      });
    }

    // 7. Alerts Page Filter Controls
    document.querySelectorAll('.filter-bar [data-severity]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-bar [data-severity]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        APP_STATE.filterSeverity = btn.getAttribute('data-severity');
        renderAlertsTables();
      });
    });

    const alertStatusFilter = document.getElementById('alertStatusFilter');
    if (alertStatusFilter) {
      alertStatusFilter.addEventListener('change', () => {
        APP_STATE.filterAlertStatus = alertStatusFilter.value;
        renderAlertsTables();
      });
    }

    const alertSearch = document.getElementById('alertSearchInput');
    if (alertSearch) {
      alertSearch.addEventListener('input', (e) => {
        APP_STATE.filterAlertQuery = e.target.value;
        renderAlertsTables();
      });
    }

    // Alert Modal Actions
    const markFalseBtn = document.getElementById('modalMarkFalseAlarmBtn');
    if (markFalseBtn) markFalseBtn.addEventListener('click', () => window.app.updateAlertStatus('Resolved (False Alarm)'));

    const markInvestigatingBtn = document.getElementById('modalMarkInvestigatingBtn');
    if (markInvestigatingBtn) markInvestigatingBtn.addEventListener('click', () => window.app.updateAlertStatus('Investigating'));

    const markResolvedBtn = document.getElementById('modalMarkResolvedBtn');
    if (markResolvedBtn) markResolvedBtn.addEventListener('click', () => window.app.updateAlertStatus('Resolved'));

    // 8. Camera Management Page Filters
    document.querySelectorAll('.filter-bar [data-cam-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-bar [data-cam-filter]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        APP_STATE.filterCameraStatus = btn.getAttribute('data-cam-filter');
        renderCameraFleetTable();
      });
    });

    const camSearch = document.getElementById('cameraSearchInput');
    if (camSearch) {
      camSearch.addEventListener('input', (e) => {
        APP_STATE.filterCameraQuery = e.target.value;
        renderCameraFleetTable();
      });
    }

    // 9. AI Detection Sliders Feedback
    const sliderConf = document.getElementById('sliderHumanConf');
    const valConf = document.getElementById('valHumanConf');
    if (sliderConf && valConf) {
      sliderConf.addEventListener('input', () => { valConf.textContent = `${sliderConf.value}%`; });
    }

    const sliderThermal = document.getElementById('sliderThermalDelta');
    const valThermal = document.getElementById('valThermalDelta');
    if (sliderThermal && valThermal) {
      sliderThermal.addEventListener('input', () => { valThermal.textContent = `${sliderThermal.value}°C`; });
    }

    const sliderLoiter = document.getElementById('sliderLoiterTime');
    const valLoiter = document.getElementById('valLoiterTime');
    if (sliderLoiter && valLoiter) {
      sliderLoiter.addEventListener('input', () => { valLoiter.textContent = `${sliderLoiter.value} Seconds`; });
    }

    const sliderTamper = document.getElementById('sliderTamperSens');
    const valTamper = document.getElementById('valTamperSens');
    if (sliderTamper && valTamper) {
      sliderTamper.addEventListener('input', () => { valTamper.textContent = `${sliderTamper.value}%`; });
    }

    const saveAiBtn = document.getElementById('saveAiConfigBtn');
    if (saveAiBtn) {
      saveAiBtn.addEventListener('click', () => {
        showToast('AI Thresholds Applied', 'Updated inference parameters synced across all local edge compute nodes', 'success');
      });
    }

    const resetAiBtn = document.getElementById('resetThresholdsBtn');
    if (resetAiBtn) {
      resetAiBtn.addEventListener('click', () => {
        if (sliderConf) { sliderConf.value = 85; valConf.textContent = '85%'; }
        if (sliderThermal) { sliderThermal.value = 3.5; valThermal.textContent = '3.5°C'; }
        if (sliderLoiter) { sliderLoiter.value = 8; valLoiter.textContent = '8 Seconds'; }
        if (sliderTamper) { sliderTamper.value = 90; valTamper.textContent = '90%'; }
        showToast('Thresholds Reset', 'Restored defense baseline sensitivity settings', 'info');
      });
    }

    // 10. Reports Generation
    const genReportBtn = document.getElementById('generateReportBtn');
    if (genReportBtn) {
      genReportBtn.addEventListener('click', () => {
        showToast('Report Compiled', 'Generated tactical briefing document for shift handover', 'success');
      });
    }

    // 11. Settings Save
    const saveSettingsBtn = document.getElementById('savePlatformSettingsBtn');
    if (saveSettingsBtn) {
      saveSettingsBtn.addEventListener('click', () => {
        showToast('Settings Saved', 'Hardware ingest and countermeasure policies persisted', 'success');
      });
    }

    // Handle Window Resizing for Canvases and Charts
    window.addEventListener('resize', () => {
      resizeCctvCanvases();
    });
  });

})();
