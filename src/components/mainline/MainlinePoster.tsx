import { memo } from "react";

const MainlinePoster = memo(({ className }: { className?: string }) => (
	<svg viewBox="0 0 800 640" preserveAspectRatio="xMidYMid meet" className={className} aria-hidden="true" focusable="false">
		<path d="M0 470L800 330" fill="none" stroke="var(--ink)" strokeOpacity="0.85" strokeWidth="2" />
	</svg>
));

MainlinePoster.displayName = "MainlinePoster";

export default MainlinePoster;
