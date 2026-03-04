import TFGEditor from "../islands/TFGEditor.tsx";

export default function Home() {
  return (
    <>
      <header>
        <div class="header-inner">
          <div class="logo">
            <svg
              class="k8s-wheel"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="50"
                cy="50"
                r="46"
                stroke="#326CE5"
                stroke-width="4"
              />
              <circle cx="50" cy="50" r="10" fill="#326CE5" />
              <g stroke="#326CE5" stroke-width="4">
                <line x1="50" y1="40" x2="50" y2="10" />
                <line x1="50" y1="60" x2="50" y2="90" />
                <line x1="37.3" y1="43.5" x2="11.5" y2="28.5" />
                <line x1="62.7" y1="56.5" x2="88.5" y2="71.5" />
                <line x1="37.3" y1="56.5" x2="11.5" y2="71.5" />
                <line x1="62.7" y1="43.5" x2="88.5" y2="28.5" />
              </g>
              <circle cx="50" cy="10" r="6" fill="#326CE5" />
              <circle cx="50" cy="90" r="6" fill="#326CE5" />
              <circle cx="11.5" cy="28.5" r="6" fill="#326CE5" />
              <circle cx="88.5" cy="71.5" r="6" fill="#326CE5" />
              <circle cx="11.5" cy="71.5" r="6" fill="#326CE5" />
              <circle cx="88.5" cy="28.5" r="6" fill="#326CE5" />
            </svg>
            <span>
              TFG/<span class="accent">poc</span>
            </span>
          </div>
          <div class="header-status">
            <div class="status-dot" />
            cluster running · namespace/tfg
          </div>
        </div>
      </header>

      <TFGEditor editable={false} />

      <footer>
        kubernetes-themed poc · built with deno fresh · read-only view mode
      </footer>
    </>
  );
}
