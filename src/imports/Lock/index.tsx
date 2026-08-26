import svgPaths from "./svg-w7d28pdt30";

export default function Lock() {
  return (
    <div className="relative size-full" data-name="lock">
      <div className="absolute bottom-[16.67%] left-1/4 right-1/4 top-[12.5%]" data-name="Primary">
        <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 12 17">
          <path d={svgPaths.p682e100} fill="var(--fill-0, #334041)" id="Primary" />
        </svg>
      </div>
    </div>
  );
}