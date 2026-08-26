import svgPaths from "./svg-mq64x4o31e";

function Icon() {
  return (
    <div className="relative shrink-0 size-[20px]" data-name="Icon">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 20">
        <g id="Icon">
          <path d={svgPaths.p1bede380} id="Vector" stroke="var(--stroke-0, #94A3B8)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.16667" />
          <path d="M15.0781 19.1667L19.2448 15" id="Vector_2" stroke="var(--stroke-0, #94A3B8)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.16667" />
          <path d="M15.0781 15L19.2448 19.1667" id="Vector_3" stroke="var(--stroke-0, #94A3B8)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.16667" />
        </g>
      </svg>
    </div>
  );
}

function Text() {
  return (
    <div className="-translate-x-1/2 -translate-y-1/2 absolute h-[7px] left-[calc(50%-0.01px)] top-[calc(50%+2px)] w-[4.359px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-[calc(50%-6.91px)] not-italic text-[#6b7280] text-[12px] top-[calc(50%-8px)] whitespace-nowrap">12</p>
      </div>
    </div>
  );
}

export default function Container() {
  return (
    <div className="content-stretch flex items-center justify-center relative size-full" data-name="Container">
      <Icon />
      <Text />
    </div>
  );
}