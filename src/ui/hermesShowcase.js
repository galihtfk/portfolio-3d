/**
 * Aesthetic Live Animated Demo — Project 03: Personal Intelligence Agent (Hermes × VPS)
 * Renders an editorial 16:9 dark-glass showcase with a realistic iPhone Telegram interface
 * looping smoothly through 3 real-world IR × AI workflows:
 *   1. User sends Telegram command to check today's emails -> Hermes replies with digest
 *   2. Proactive Geopolitical & Market breaking news alert
 *   3. Scheduled VPS Cronjob (Auto Market Position / NFT Mint) -> SUCCESS notification
 */

export function renderHermesLiveDemo() {
  return `
    <div class="hermes-stage" aria-label="Animated demo of Hermes Agent running on Telegram and VPS">
      <!-- Subtle ambient architectural glow -->
      <div class="hermes-stage__glow hermes-stage__glow--left" aria-hidden="true"></div>
      <div class="hermes-stage__glow hermes-stage__glow--right" aria-hidden="true"></div>

      <!-- Flanking IR × AI Editorial Context Cards -->
      <aside class="hermes-rail hermes-rail--left" aria-hidden="true">
        <div class="hermes-telemetry">
          <div class="hermes-telemetry__top">
            <span class="hermes-dot hermes-dot--emerald"></span>
            <span>VPS &middot; ONLINE</span>
          </div>
          <p class="hermes-telemetry__title">Hermes Agent</p>
          <p class="hermes-telemetry__sub">Singapore Edge &middot; 24/7 Loop</p>
          <div class="hermes-telemetry__bar">
            <span></span>
          </div>
        </div>

        <div class="hermes-telemetry hermes-telemetry--compact">
          <p class="hermes-telemetry__label">Active Monitors</p>
          <ul class="hermes-telemetry__list">
            <li><span>IR &amp; Geopolitics</span><strong>4 Feeds</strong></li>
            <li><span>Equity &amp; Macro</span><strong>Live</strong></li>
            <li><span>On-Chain Cron</span><strong>Armed</strong></li>
          </ul>
        </div>
      </aside>

      <!-- Center Smartphone Frame running Telegram -->
      <div class="hermes-phone" aria-hidden="true">
        <div class="hermes-phone__notch"></div>

        <!-- iOS Status Bar -->
        <div class="hermes-phone__status">
          <span class="tabular-nums">07:02</span>
          <span class="hermes-phone__signals">5G &middot; 98%</span>
        </div>

        <!-- Telegram Header -->
        <div class="hermes-tg-header">
          <div class="hermes-tg-avatar">
            <img src="/images/logos/hermes-agent.png" alt="" />
          </div>
          <div class="hermes-tg-meta">
            <span class="hermes-tg-name">Hermes Agent</span>
            <span class="hermes-tg-online">bot &middot; running on VPS</span>
          </div>
        </div>

        <!-- Animated Telegram Chat Stream (15s seamless loop via CSS keyframes) -->
        <div class="hermes-tg-body">
          <!-- Push Notification Banner (Slides in during Scene 2) -->
          <div class="hermes-push">
            <span class="hermes-push__icon">!</span>
            <div class="hermes-push__copy">
              <strong>Geopolitical Alert &middot; BBC / CNBC</strong>
              <span>South China Sea corridor talks reopen; Brent -1.4%</span>
            </div>
          </div>

          <!-- Scene 1: User asks to check emails -->
          <div class="hermes-msg hermes-msg--user hermes-seq-1">
            Check today's important emails &amp; brief me.
            <time>07:00</time>
          </div>

          <!-- Typing indicator -->
          <div class="hermes-typing hermes-seq-typing">
            <span></span><span></span><span></span>
          </div>

          <!-- Hermes Email Digest Response -->
          <div class="hermes-msg hermes-msg--bot hermes-seq-2">
            <div class="hermes-msg__title">Inbox Brief &middot; 3 Priority</div>
            <div class="hermes-msg__row">
              <span class="hermes-tag hermes-tag--blue">IR</span>
              <span>ASEAN Maritime Forum draft invite</span>
            </div>
            <div class="hermes-msg__row">
              <span class="hermes-tag hermes-tag--amber">MKT</span>
              <span>Global equity open &amp; yield note</span>
            </div>
            <div class="hermes-msg__row">
              <span class="hermes-tag hermes-tag--slate">SYS</span>
              <span>Cloudflare DNS verified OK</span>
            </div>
            <time>07:00</time>
          </div>

          <!-- Scene 2: Proactive Breaking News -->
          <div class="hermes-msg hermes-msg--bot hermes-msg--alert hermes-seq-3">
            <div class="hermes-msg__title">News Watch &middot; High Signal</div>
            <p class="hermes-msg__p">
              G7 ministers issue joint AI governance statement. USD/IDR steady ahead of Jakarta session.
            </p>
            <time>07:01</time>
          </div>

          <!-- Scene 3: Cronjob Executed -> SUCCESS -->
          <div class="hermes-msg hermes-msg--bot hermes-msg--success hermes-seq-4">
            <div class="hermes-success-head">
              <span class="hermes-badge-success">&#10003; SUCCESS</span>
              <span class="hermes-cron-id">cron &middot; 07:02 WIB</span>
            </div>
            <p class="hermes-msg__p">
              Auto-execution completed: <strong>ETH Long (0.25x)</strong> &amp; commemorative <strong>NFT mint</strong> confirmed on-chain.
            </p>
            <time>07:02</time>
          </div>
        </div>

        <!-- Telegram Input Bar -->
        <div class="hermes-tg-input">
          <span class="hermes-tg-input__text">Message Hermes Agent...</span>
          <span class="hermes-tg-send" aria-hidden="true">&#10148;</span>
        </div>
      </div>

      <!-- Right Flanking Status Card -->
      <aside class="hermes-rail hermes-rail--right" aria-hidden="true">
        <div class="hermes-telemetry hermes-telemetry--compact">
          <p class="hermes-telemetry__label">Automation Log</p>
          <ul class="hermes-telemetry__log">
            <li class="hermes-log-1">
              <span class="hermes-dot hermes-dot--sky"></span>
              <span>Email digest sent</span>
            </li>
            <li class="hermes-log-2">
              <span class="hermes-dot hermes-dot--amber"></span>
              <span>IR news alert pushed</span>
            </li>
            <li class="hermes-log-3">
              <span class="hermes-dot hermes-dot--emerald"></span>
              <span>Cronjob &middot; Success</span>
            </li>
          </ul>
        </div>

        <div class="hermes-telemetry hermes-telemetry--mini">
          <span class="hermes-telemetry__label">Ecosystem</span>
          <div class="hermes-ecosystem-row">
            <img src="/images/logos/hermes-agent.png" alt="" />
            <img src="/images/logos/muse.jpg" alt="" />
            <img src="/images/logos/antigravity.png" alt="" />
          </div>
        </div>
      </aside>
    </div>
  `;
}
