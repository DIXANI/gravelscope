(() => {
  const STORAGE_KEY = 'gs_consent_v1';

  function readConsent() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null) return null;
      return {
        analytics: Boolean(parsed.analytics),
        advertising: Boolean(parsed.advertising),
        updatedAt: parsed.updatedAt || null
      };
    } catch (_) {
      return null;
    }
  }

  function writeConsent(analytics, advertising) {
    const payload = {
      analytics: Boolean(analytics),
      advertising: Boolean(advertising),
      updatedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {
      // Ignore storage errors in restricted browsing modes.
    }
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: payload.analytics ? 'granted' : 'denied',
        ad_storage: payload.advertising ? 'granted' : 'denied',
        ad_user_data: payload.advertising ? 'granted' : 'denied',
        ad_personalization: payload.advertising ? 'granted' : 'denied'
      });
    }
    return payload;
  }

  function buildBanner() {
    if (document.getElementById('gs-consent-banner')) return;

    const banner = document.createElement('section');
    banner.id = 'gs-consent-banner';
    banner.className = 'consent-banner hidden';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Cookie and privacy preferences');
    banner.setAttribute('aria-live', 'polite');

    banner.innerHTML = `
      <div class="consent-inner">
        <div class="consent-copy">
          <strong class="consent-title">Cookie &amp; Privacy Preferences</strong>
          <p>GravelScope uses essential storage for your theme and consent choices. Optional cookies for Analytics (Google Analytics) and Advertising (Google AdSense) remain off until you choose. <a href="/privacy-policy/">Privacy Policy</a>.</p>
        </div>
        <div class="consent-manage hidden" id="gs-consent-manage">
          <div class="consent-row">
            <div>
              <strong>Strictly necessary</strong>
              <span>Stores your consent choice and light/dark theme preference.</span>
            </div>
            <span class="consent-badge">Always active</span>
          </div>
          <label class="consent-row consent-toggle" for="gs-consent-analytics">
            <div>
              <strong>Analytics</strong>
              <span>Google Analytics 4 to understand aggregate page traffic.</span>
            </div>
            <input type="checkbox" id="gs-consent-analytics">
          </label>
          <label class="consent-row consent-toggle" for="gs-consent-ads">
            <div>
              <strong>Advertising</strong>
              <span>Google AdSense to serve and measure ads.</span>
            </div>
            <input type="checkbox" id="gs-consent-ads">
          </label>
        </div>
        <div class="consent-actions">
          <button type="button" class="consent-btn consent-btn-secondary" id="gs-consent-reject">Reject</button>
          <button type="button" class="consent-btn consent-btn-outline" id="gs-consent-manage-btn" aria-expanded="false" aria-controls="gs-consent-manage">Manage</button>
          <button type="button" class="consent-btn consent-btn-primary hidden" id="gs-consent-save">Save preferences</button>
          <button type="button" class="consent-btn consent-btn-primary" id="gs-consent-accept">Accept</button>
        </div>
      </div>
    `;

    document.body.appendChild(banner);

    const managePanel = document.getElementById('gs-consent-manage');
    const manageBtn = document.getElementById('gs-consent-manage-btn');
    const saveBtn = document.getElementById('gs-consent-save');
    const acceptBtn = document.getElementById('gs-consent-accept');
    const rejectBtn = document.getElementById('gs-consent-reject');
    const analyticsBox = document.getElementById('gs-consent-analytics');
    const adsBox = document.getElementById('gs-consent-ads');

    function syncInputs(saved) {
      analyticsBox.checked = saved ? saved.analytics : false;
      adsBox.checked = saved ? saved.advertising : false;
    }

    function setManageOpen(open) {
      managePanel.classList.toggle('hidden', !open);
      saveBtn.classList.toggle('hidden', !open);
      manageBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function openBanner(showManage) {
      syncInputs(readConsent());
      setManageOpen(Boolean(showManage));
      banner.classList.remove('hidden');
    }

    function closeBanner() {
      banner.classList.add('hidden');
    }

    manageBtn.addEventListener('click', () => {
      const isHidden = managePanel.classList.contains('hidden');
      setManageOpen(isHidden);
    });

    acceptBtn.addEventListener('click', () => {
      writeConsent(true, true);
      closeBanner();
    });

    rejectBtn.addEventListener('click', () => {
      writeConsent(false, false);
      closeBanner();
    });

    saveBtn.addEventListener('click', () => {
      writeConsent(analyticsBox.checked, adsBox.checked);
      closeBanner();
    });

    document.querySelectorAll('[data-cookie-settings]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openBanner(true);
      });
    });

    if (!readConsent()) {
      openBanner(false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildBanner);
  } else {
    buildBanner();
  }
})();
