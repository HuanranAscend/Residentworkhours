import svgPaths from "./svg-98kwe75n6d";

function Text() {
  return (
    <div className="bg-[#eff6ff] h-[22px] relative rounded-[10px] shrink-0 w-[80.109px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Medium',sans-serif] font-medium leading-[18px] left-[8px] not-italic text-[#2563eb] text-[12px] top-[2.5px] tracking-[0.96px] uppercase whitespace-nowrap">Current</p>
      </div>
    </div>
  );
}

function Text1() {
  return (
    <div className="h-[20px] relative shrink-0 w-[74.539px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#64748b] text-[14px] top-[0.5px] whitespace-nowrap">In progress</p>
      </div>
    </div>
  );
}

function ChevronIcon() {
  return (
    <div className="relative size-[16px]" data-name="ChevronIcon">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g id="ChevronIcon">
          <path d="M4 6L8 10L12 6" id="Vector" stroke="var(--stroke-0, #6B7280)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
        </g>
      </svg>
    </div>
  );
}

function ChevronIconTransform() {
  return (
    <div className="relative shrink-0 size-[16px]" data-name="ChevronIcon (transform)">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <div className="absolute flex items-center justify-center left-0 size-[16px] top-0">
          <div className="flex-none rotate-180">
            <ChevronIcon />
          </div>
        </div>
      </div>
    </div>
  );
}

function Container1() {
  return (
    <div className="relative shrink-0" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[6px] items-center relative size-full">
        <Text1 />
        <ChevronIconTransform />
      </div>
    </div>
  );
}

function Container() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-between relative size-full">
        <Text />
        <Container1 />
      </div>
    </div>
  );
}

function Paragraph() {
  return (
    <div className="h-[32px] relative shrink-0 w-[293px]" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[8px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[24px] not-italic relative shrink-0 text-[#111827] text-[16px] whitespace-nowrap">28 Apr 2026 – 25 May 2026</p>
      </div>
    </div>
  );
}

function Paragraph1() {
  return (
    <div className="h-[22px] relative shrink-0 w-[293px]" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[2px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[#64748b] text-[14px] whitespace-nowrap">3/4 timesheet submitted</p>
      </div>
    </div>
  );
}

function Button() {
  return (
    <div className="relative shrink-0 w-full" data-name="Button">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pb-[16px] pt-[17.5px] px-[16px] relative size-full">
        <Container />
        <Paragraph />
        <Paragraph1 />
      </div>
    </div>
  );
}

function IconCheck() {
  return (
    <div className="relative shrink-0 size-[16px]" data-name="IconCheck">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g clipPath="url(#clip0_3293_3071)" id="IconCheck">
          <path d={svgPaths.p18fd4c00} fill="var(--fill-0, #368752)" id="Vector" />
        </g>
        <defs>
          <clipPath id="clip0_3293_3071">
            <rect fill="white" height="16" width="16" />
          </clipPath>
        </defs>
      </svg>
    </div>
  );
}

function Container4() {
  return (
    <div className="h-[18px] relative shrink-0 w-[16px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[2px] relative size-full">
        <IconCheck />
      </div>
    </div>
  );
}

function Paragraph2() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[#111827] text-[14px] whitespace-nowrap">Max 80h/week avg</p>
      </div>
    </div>
  );
}

function Paragraph3() {
  return (
    <div className="h-[22px] relative shrink-0 w-[273px]" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[2px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[#6b7280] text-[14px] whitespace-nowrap">1.0h avg</p>
      </div>
    </div>
  );
}

function Container5() {
  return (
    <div className="flex-[273_0_0] min-w-px relative" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <Paragraph2 />
        <Paragraph3 />
      </div>
    </div>
  );
}

function RuleRow() {
  return (
    <div className="relative shrink-0 w-full" data-name="RuleRow">
      <div aria-hidden className="absolute border-[#f1f5f9] border-b border-solid inset-0 pointer-events-none" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[12px] items-start pb-[13px] pt-[12px] px-[12px] relative size-full">
        <Container4 />
        <Container5 />
      </div>
    </div>
  );
}

function IconCheck1() {
  return (
    <div className="relative shrink-0 size-[16px]" data-name="IconCheck">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g clipPath="url(#clip0_3293_3071)" id="IconCheck">
          <path d={svgPaths.p18fd4c00} fill="var(--fill-0, #368752)" id="Vector" />
        </g>
        <defs>
          <clipPath id="clip0_3293_3071">
            <rect fill="white" height="16" width="16" />
          </clipPath>
        </defs>
      </svg>
    </div>
  );
}

function Container6() {
  return (
    <div className="h-[18px] relative shrink-0 w-[16px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[2px] relative size-full">
        <IconCheck1 />
      </div>
    </div>
  );
}

function Paragraph4() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[#111827] text-[14px] whitespace-nowrap">1 day off in 7</p>
      </div>
    </div>
  );
}

function Paragraph5() {
  return (
    <div className="h-[22px] relative shrink-0 w-[273px]" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[2px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[#6b7280] text-[14px] whitespace-nowrap">6.8 days off recorded</p>
      </div>
    </div>
  );
}

function Container7() {
  return (
    <div className="flex-[273_0_0] min-w-px relative" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <Paragraph4 />
        <Paragraph5 />
      </div>
    </div>
  );
}

function RuleRow1() {
  return (
    <div className="relative shrink-0 w-full" data-name="RuleRow">
      <div aria-hidden className="absolute border-[#f1f5f9] border-b border-solid inset-0 pointer-events-none" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[12px] items-start pb-[13px] pt-[12px] px-[12px] relative size-full">
        <Container6 />
        <Container7 />
      </div>
    </div>
  );
}

function IconCheck2() {
  return (
    <div className="relative shrink-0 size-[16px]" data-name="IconCheck">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g clipPath="url(#clip0_3293_3071)" id="IconCheck">
          <path d={svgPaths.p18fd4c00} fill="var(--fill-0, #368752)" id="Vector" />
        </g>
        <defs>
          <clipPath id="clip0_3293_3071">
            <rect fill="white" height="16" width="16" />
          </clipPath>
        </defs>
      </svg>
    </div>
  );
}

function Container8() {
  return (
    <div className="h-[18px] relative shrink-0 w-[16px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[2px] relative size-full">
        <IconCheck2 />
      </div>
    </div>
  );
}

function Paragraph6() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[#111827] text-[14px] whitespace-nowrap">Max 24h continuous duty</p>
      </div>
    </div>
  );
}

function Paragraph7() {
  return (
    <div className="h-[22px] relative shrink-0 w-[273px]" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[2px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[#6b7280] text-[14px] whitespace-nowrap">4.0h longest shift</p>
      </div>
    </div>
  );
}

function Container9() {
  return (
    <div className="flex-[273_0_0] min-w-px relative" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <Paragraph6 />
        <Paragraph7 />
      </div>
    </div>
  );
}

function RuleRow2() {
  return (
    <div className="relative shrink-0 w-full" data-name="RuleRow">
      <div aria-hidden className="absolute border-[#f1f5f9] border-b border-solid inset-0 pointer-events-none" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[12px] items-start pb-[13px] pt-[12px] px-[12px] relative size-full">
        <Container8 />
        <Container9 />
      </div>
    </div>
  );
}

function IconCheck3() {
  return (
    <div className="relative shrink-0 size-[16px]" data-name="IconCheck">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g clipPath="url(#clip0_3293_3071)" id="IconCheck">
          <path d={svgPaths.p18fd4c00} fill="var(--fill-0, #368752)" id="Vector" />
        </g>
        <defs>
          <clipPath id="clip0_3293_3071">
            <rect fill="white" height="16" width="16" />
          </clipPath>
        </defs>
      </svg>
    </div>
  );
}

function Container10() {
  return (
    <div className="h-[18px] relative shrink-0 w-[16px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[2px] relative size-full">
        <IconCheck3 />
      </div>
    </div>
  );
}

function Paragraph8() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[#111827] text-[14px] whitespace-nowrap">14h break after 24h call</p>
      </div>
    </div>
  );
}

function Paragraph9() {
  return (
    <div className="h-[22px] relative shrink-0 w-[273px]" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[2px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[#6b7280] text-[14px] whitespace-nowrap">No 24h calls</p>
      </div>
    </div>
  );
}

function Container11() {
  return (
    <div className="flex-[273_0_0] min-w-px relative" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <Paragraph8 />
        <Paragraph9 />
      </div>
    </div>
  );
}

function RuleRow3() {
  return (
    <div className="relative shrink-0 w-full" data-name="RuleRow">
      <div aria-hidden className="absolute border-[#f1f5f9] border-b border-solid inset-0 pointer-events-none" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[12px] items-start pb-[13px] pt-[12px] px-[12px] relative size-full">
        <Container10 />
        <Container11 />
      </div>
    </div>
  );
}

function IconCheck4() {
  return (
    <div className="relative shrink-0 size-[16px]" data-name="IconCheck">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g clipPath="url(#clip0_3293_3071)" id="IconCheck">
          <path d={svgPaths.p18fd4c00} fill="var(--fill-0, #368752)" id="Vector" />
        </g>
        <defs>
          <clipPath id="clip0_3293_3071">
            <rect fill="white" height="16" width="16" />
          </clipPath>
        </defs>
      </svg>
    </div>
  );
}

function Container12() {
  return (
    <div className="h-[18px] relative shrink-0 w-[16px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[2px] relative size-full">
        <IconCheck4 />
      </div>
    </div>
  );
}

function Paragraph10() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[#111827] text-[14px] whitespace-nowrap">8h break after work period</p>
      </div>
    </div>
  );
}

function Paragraph11() {
  return (
    <div className="h-[22px] relative shrink-0 w-[273px]" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[2px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[#6b7280] text-[14px] whitespace-nowrap">No consecutive shifts</p>
      </div>
    </div>
  );
}

function Container13() {
  return (
    <div className="flex-[273_0_0] min-w-px relative" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <Paragraph10 />
        <Paragraph11 />
      </div>
    </div>
  );
}

function RuleRow4() {
  return (
    <div className="relative shrink-0 w-full" data-name="RuleRow">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[12px] items-start p-[12px] relative size-full">
        <Container12 />
        <Container13 />
      </div>
    </div>
  );
}

function Container3() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <RuleRow />
        <RuleRow1 />
        <RuleRow2 />
        <RuleRow3 />
        <RuleRow4 />
      </div>
    </div>
  );
}

function Text2() {
  return (
    <div className="absolute h-[18px] left-[13.53px] top-0 w-[14.797px]" data-name="Text">
      <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[18px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">Su</p>
    </div>
  );
}

function Text3() {
  return (
    <div className="absolute h-[18px] left-[53.76px] top-0 w-[18.039px]" data-name="Text">
      <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[18px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">Mo</p>
    </div>
  );
}

function Text4() {
  return (
    <div className="absolute h-[18px] left-[97.66px] top-0 w-[13.961px]" data-name="Text">
      <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[18px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">Tu</p>
    </div>
  );
}

function Text5() {
  return (
    <div className="absolute h-[18px] left-[137.39px] top-0 w-[18.211px]" data-name="Text">
      <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[18px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">We</p>
    </div>
  );
}

function Text6() {
  return (
    <div className="absolute h-[18px] left-[180.93px] top-0 w-[14.844px]" data-name="Text">
      <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[18px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">Th</p>
    </div>
  );
}

function Text7() {
  return (
    <div className="absolute h-[18px] left-[224.59px] top-0 w-[11.25px]" data-name="Text">
      <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[18px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">Fr</p>
    </div>
  );
}

function Text8() {
  return (
    <div className="absolute h-[18px] left-[264.85px] top-0 w-[14.438px]" data-name="Text">
      <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[18px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">Sa</p>
    </div>
  );
}

function Container16() {
  return (
    <div className="h-[18px] relative shrink-0 w-full" data-name="Container">
      <Text2 />
      <Text3 />
      <Text4 />
      <Text5 />
      <Text6 />
      <Text7 />
      <Text8 />
    </div>
  );
}

function ContainerMargin() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container (margin)">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[14px] relative size-full">
        <Container16 />
      </div>
    </div>
  );
}

function Text9() {
  return (
    <div className="h-[12px] relative shrink-0 w-[14.766px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">26</p>
      </div>
    </div>
  );
}

function Container19() {
  return (
    <div className="h-[13px] relative shrink-0 w-[6.5px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#d1d5db] text-[13px] top-[0.5px] whitespace-nowrap">–</p>
      </div>
    </div>
  );
}

function DayCircle() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text9 />
        <Container19 />
      </div>
    </div>
  );
}

function Container18() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-0 top-0 w-[41.852px]" data-name="Container">
      <DayCircle />
    </div>
  );
}

function Text10() {
  return (
    <div className="h-[12px] relative shrink-0 w-[14.109px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">27</p>
      </div>
    </div>
  );
}

function Container21() {
  return (
    <div className="h-[13px] relative shrink-0 w-[6.5px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#d1d5db] text-[13px] top-[0.5px] whitespace-nowrap">–</p>
      </div>
    </div>
  );
}

function DayCircle1() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text10 />
        <Container21 />
      </div>
    </div>
  );
}

function Container20() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[41.85px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle1 />
    </div>
  );
}

function Text11() {
  return (
    <div className="h-[12px] relative shrink-0 w-[14.742px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">28</p>
      </div>
    </div>
  );
}

function Container23() {
  return (
    <div className="h-[13px] relative shrink-0 w-[20.906px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">12h</p>
      </div>
    </div>
  );
}

function DayCircle2() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text11 />
        <Container23 />
      </div>
    </div>
  );
}

function Container22() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[83.71px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle2 />
    </div>
  );
}

function Text12() {
  return (
    <div className="h-[12px] relative shrink-0 w-[14.766px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">29</p>
      </div>
    </div>
  );
}

function Container25() {
  return (
    <div className="h-[13px] relative shrink-0 w-[18.266px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">11h</p>
      </div>
    </div>
  );
}

function DayCircle3() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text12 />
        <Container25 />
      </div>
    </div>
  );
}

function Container24() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[125.57px] top-0 w-[41.852px]" data-name="Container">
      <DayCircle3 />
    </div>
  );
}

function Text13() {
  return (
    <div className="h-[12px] relative shrink-0 w-[14.984px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">30</p>
      </div>
    </div>
  );
}

function Container27() {
  return (
    <div className="h-[13px] relative shrink-0 w-[21.18px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">10h</p>
      </div>
    </div>
  );
}

function DayCircle4() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text13 />
        <Container27 />
      </div>
    </div>
  );
}

function Container26() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[167.42px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle4 />
    </div>
  );
}

function Text14() {
  return (
    <div className="h-[12px] relative shrink-0 w-[4.883px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-[calc(50%-16.21px)] not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">1 May</p>
      </div>
    </div>
  );
}

function Container29() {
  return (
    <div className="h-[13px] relative shrink-0 w-[20.906px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">12h</p>
      </div>
    </div>
  );
}

function DayCircle5() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text14 />
        <Container29 />
      </div>
    </div>
  );
}

function Container28() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[209.28px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle5 />
    </div>
  );
}

function Text15() {
  return (
    <div className="h-[12px] relative shrink-0 w-[7.32px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">2</p>
      </div>
    </div>
  );
}

function Container31() {
  return (
    <div className="h-[13px] relative shrink-0 w-[21.008px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">13h</p>
      </div>
    </div>
  );
}

function DayCircle6() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text15 />
        <Container31 />
      </div>
    </div>
  );
}

function Container30() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[251.14px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle6 />
    </div>
  );
}

function Container17() {
  return (
    <div className="h-[44px] relative shrink-0 w-full" data-name="Container">
      <Container18 />
      <Container20 />
      <Container22 />
      <Container24 />
      <Container26 />
      <Container28 />
      <Container30 />
    </div>
  );
}

function ContainerMargin1() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container (margin)">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[4px] relative size-full">
        <Container17 />
      </div>
    </div>
  );
}

function Text16() {
  return (
    <div className="h-[12px] relative shrink-0 w-[7.414px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">3</p>
      </div>
    </div>
  );
}

function Container34() {
  return (
    <div className="h-[13px] relative shrink-0 w-[21.18px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">10h</p>
      </div>
    </div>
  );
}

function DayCircle7() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text16 />
        <Container34 />
      </div>
    </div>
  );
}

function Container33() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-0 top-0 w-[41.852px]" data-name="Container">
      <DayCircle7 />
    </div>
  );
}

function Text17() {
  return (
    <div className="h-[12px] relative shrink-0 w-[7.758px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">4</p>
      </div>
    </div>
  );
}

function Container36() {
  return (
    <div className="h-[13px] relative shrink-0 w-[15.734px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">8h</p>
      </div>
    </div>
  );
}

function DayCircle8() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text17 />
        <Container36 />
      </div>
    </div>
  );
}

function Container35() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[41.85px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle8 />
    </div>
  );
}

function Text18() {
  return (
    <div className="h-[12px] relative shrink-0 w-[7.125px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">5</p>
      </div>
    </div>
  );
}

function Container38() {
  return (
    <div className="h-[13px] relative shrink-0 w-[15.047px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">7h</p>
      </div>
    </div>
  );
}

function DayCircle9() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text18 />
        <Container38 />
      </div>
    </div>
  );
}

function Container37() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[83.71px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle9 />
    </div>
  );
}

function Text19() {
  return (
    <div className="h-[12px] relative shrink-0 w-[7.445px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">6</p>
      </div>
    </div>
  );
}

function Container40() {
  return (
    <div className="h-[13px] relative shrink-0 w-[15.047px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">7h</p>
      </div>
    </div>
  );
}

function DayCircle10() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text19 />
        <Container40 />
      </div>
    </div>
  );
}

function Container39() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[125.57px] top-0 w-[41.852px]" data-name="Container">
      <DayCircle10 />
    </div>
  );
}

function Text20() {
  return (
    <div className="h-[12px] relative shrink-0 w-[6.797px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">7</p>
      </div>
    </div>
  );
}

function Container42() {
  return (
    <div className="h-[13px] relative shrink-0 w-[15.047px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">7h</p>
      </div>
    </div>
  );
}

function DayCircle11() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text20 />
        <Container42 />
      </div>
    </div>
  );
}

function Container41() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[167.42px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle11 />
    </div>
  );
}

function Text21() {
  return (
    <div className="h-[12px] relative shrink-0 w-[7.43px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">8</p>
      </div>
    </div>
  );
}

function Container44() {
  return (
    <div className="h-[13px] relative shrink-0 w-[15.75px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">6h</p>
      </div>
    </div>
  );
}

function DayCircle12() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text21 />
        <Container44 />
      </div>
    </div>
  );
}

function Container43() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[209.28px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle12 />
    </div>
  );
}

function Text22() {
  return (
    <div className="h-[12px] relative shrink-0 w-[7.445px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">9</p>
      </div>
    </div>
  );
}

function Icon() {
  return (
    <div className="relative shrink-0 size-[13px]" data-name="Icon">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 13 13">
        <g clipPath="url(#clip0_3293_3066)" id="Icon">
          <path d={svgPaths.p29ad600} id="Vector" stroke="var(--stroke-0, #D97706)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.8125" />
          <path d={svgPaths.pb4ce200} id="Vector_2" stroke="var(--stroke-0, #D97706)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.8125" />
          <path d="M6.5 1.08333V1.625" id="Vector_3" stroke="var(--stroke-0, #D97706)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.8125" />
        </g>
        <defs>
          <clipPath id="clip0_3293_3066">
            <rect fill="white" height="13" width="13" />
          </clipPath>
        </defs>
      </svg>
    </div>
  );
}

function Container46() {
  return (
    <div className="relative shrink-0" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center relative size-full">
        <Icon />
      </div>
    </div>
  );
}

function DayCircle13() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text22 />
        <Container46 />
      </div>
    </div>
  );
}

function Container45() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[251.14px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle13 />
    </div>
  );
}

function Container32() {
  return (
    <div className="h-[44px] relative shrink-0 w-full" data-name="Container">
      <Container33 />
      <Container35 />
      <Container37 />
      <Container39 />
      <Container41 />
      <Container43 />
      <Container45 />
    </div>
  );
}

function ContainerMargin2() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container (margin)">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[4px] relative size-full">
        <Container32 />
      </div>
    </div>
  );
}

function Text23() {
  return (
    <div className="h-[12px] relative shrink-0 w-[12.453px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">10</p>
      </div>
    </div>
  );
}

function Container49() {
  return (
    <div className="h-[13px] relative shrink-0 w-[6.5px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#d1d5db] text-[13px] top-[0.5px] whitespace-nowrap">–</p>
      </div>
    </div>
  );
}

function DayCircle14() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text23 />
        <Container49 />
      </div>
    </div>
  );
}

function Container48() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-0 top-0 w-[41.852px]" data-name="Container">
      <DayCircle14 />
    </div>
  );
}

function Text24() {
  return (
    <div className="h-[12px] relative shrink-0 w-[9.766px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">11</p>
      </div>
    </div>
  );
}

function Container51() {
  return (
    <div className="h-[13px] relative shrink-0 w-[21.375px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">14h</p>
      </div>
    </div>
  );
}

function DayCircle15() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text24 />
        <Container51 />
      </div>
    </div>
  );
}

function Container50() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[41.85px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle15 />
    </div>
  );
}

function Text25() {
  return (
    <div className="h-[12px] relative shrink-0 w-[12.203px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">12</p>
      </div>
    </div>
  );
}

function Container53() {
  return (
    <div className="h-[13px] relative shrink-0 w-[21.375px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">14h</p>
      </div>
    </div>
  );
}

function DayCircle16() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text25 />
        <Container53 />
      </div>
    </div>
  );
}

function Container52() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[83.71px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle16 />
    </div>
  );
}

function Text26() {
  return (
    <div className="h-[12px] relative shrink-0 w-[12.297px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">13</p>
      </div>
    </div>
  );
}

function Container55() {
  return (
    <div className="h-[13px] relative shrink-0 w-[21.008px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">13h</p>
      </div>
    </div>
  );
}

function DayCircle17() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text26 />
        <Container55 />
      </div>
    </div>
  );
}

function Container54() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[125.57px] top-0 w-[41.852px]" data-name="Container">
      <DayCircle17 />
    </div>
  );
}

function Text27() {
  return (
    <div className="h-[12px] relative shrink-0 w-[12.633px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">14</p>
      </div>
    </div>
  );
}

function Container57() {
  return (
    <div className="h-[13px] relative shrink-0 w-[21.375px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">14h</p>
      </div>
    </div>
  );
}

function DayCircle18() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text27 />
        <Container57 />
      </div>
    </div>
  );
}

function Container56() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[167.42px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle18 />
    </div>
  );
}

function Text28() {
  return (
    <div className="relative shrink-0 size-[12px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">15</p>
      </div>
    </div>
  );
}

function Container59() {
  return (
    <div className="h-[13px] relative shrink-0 w-[21.375px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">14h</p>
      </div>
    </div>
  );
}

function DayCircle19() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text28 />
        <Container59 />
      </div>
    </div>
  );
}

function Container58() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[209.28px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle19 />
    </div>
  );
}

function Text29() {
  return (
    <div className="h-[12px] relative shrink-0 w-[12.328px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">16</p>
      </div>
    </div>
  );
}

function Container61() {
  return (
    <div className="h-[13px] relative shrink-0 w-[21.375px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">14h</p>
      </div>
    </div>
  );
}

function DayCircle20() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text29 />
        <Container61 />
      </div>
    </div>
  );
}

function Container60() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[251.14px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle20 />
    </div>
  );
}

function Container47() {
  return (
    <div className="h-[44px] relative shrink-0 w-full" data-name="Container">
      <Container48 />
      <Container50 />
      <Container52 />
      <Container54 />
      <Container56 />
      <Container58 />
      <Container60 />
    </div>
  );
}

function ContainerMargin3() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container (margin)">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[4px] relative size-full">
        <Container47 />
      </div>
    </div>
  );
}

function Text30() {
  return (
    <div className="h-[12px] relative shrink-0 w-[11.672px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">17</p>
      </div>
    </div>
  );
}

function Container64() {
  return (
    <div className="h-[13px] relative shrink-0 w-[6.5px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#d1d5db] text-[13px] top-[0.5px] whitespace-nowrap">–</p>
      </div>
    </div>
  );
}

function DayCircle21() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text30 />
        <Container64 />
      </div>
    </div>
  );
}

function Container63() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-0 top-0 w-[41.852px]" data-name="Container">
      <DayCircle21 />
    </div>
  );
}

function Text31() {
  return (
    <div className="h-[12px] relative shrink-0 w-[12.305px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">18</p>
      </div>
    </div>
  );
}

function Container66() {
  return (
    <div className="h-[13px] relative shrink-0 w-[20.906px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">12h</p>
      </div>
    </div>
  );
}

function DayCircle22() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text31 />
        <Container66 />
      </div>
    </div>
  );
}

function Container65() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[41.85px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle22 />
    </div>
  );
}

function Text32() {
  return (
    <div className="h-[12px] relative shrink-0 w-[12.328px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">19</p>
      </div>
    </div>
  );
}

function Container68() {
  return (
    <div className="h-[13px] relative shrink-0 w-[21.008px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">13h</p>
      </div>
    </div>
  );
}

function DayCircle23() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text32 />
        <Container68 />
      </div>
    </div>
  );
}

function Container67() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[83.71px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle23 />
    </div>
  );
}

function Text33() {
  return (
    <div className="h-[12px] relative shrink-0 w-[14.891px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">20</p>
      </div>
    </div>
  );
}

function Container70() {
  return (
    <div className="h-[13px] relative shrink-0 w-[20.906px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#374151] text-[13px] top-[0.5px] whitespace-nowrap">12h</p>
      </div>
    </div>
  );
}

function DayCircle24() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text33 />
        <Container70 />
      </div>
    </div>
  );
}

function Container69() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[125.57px] top-0 w-[41.852px]" data-name="Container">
      <DayCircle24 />
    </div>
  );
}

function Text34() {
  return (
    <div className="h-[12px] relative shrink-0 w-[12.203px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">21</p>
      </div>
    </div>
  );
}

function Container72() {
  return (
    <div className="h-[13px] relative shrink-0 w-[6.5px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#d1d5db] text-[13px] top-[0.5px] whitespace-nowrap">–</p>
      </div>
    </div>
  );
}

function DayCircle25() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text34 />
        <Container72 />
      </div>
    </div>
  );
}

function Container71() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[167.42px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle25 />
    </div>
  );
}

function Text35() {
  return (
    <div className="h-[12px] relative shrink-0 w-[14.641px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">22</p>
      </div>
    </div>
  );
}

function Container74() {
  return (
    <div className="h-[13px] relative shrink-0 w-[6.5px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#d1d5db] text-[13px] top-[0.5px] whitespace-nowrap">–</p>
      </div>
    </div>
  );
}

function DayCircle26() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text35 />
        <Container74 />
      </div>
    </div>
  );
}

function Container73() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[209.28px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle26 />
    </div>
  );
}

function Text36() {
  return (
    <div className="h-[12px] relative shrink-0 w-[14.734px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[12px] left-0 not-italic text-[#6b7280] text-[12px] top-[0.5px] whitespace-nowrap">23</p>
      </div>
    </div>
  );
}

function Container76() {
  return (
    <div className="h-[13px] relative shrink-0 w-[6.5px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[13px] left-0 not-italic text-[#d1d5db] text-[13px] top-[0.5px] whitespace-nowrap">–</p>
      </div>
    </div>
  );
}

function DayCircle27() {
  return (
    <div className="h-full min-h-[44px] relative shrink-0" data-name="DayCircle">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-center min-h-[inherit] relative size-full">
        <Text36 />
        <Container76 />
      </div>
    </div>
  );
}

function Container75() {
  return (
    <div className="absolute content-stretch flex h-[44px] items-start justify-center left-[251.14px] top-0 w-[41.859px]" data-name="Container">
      <DayCircle27 />
    </div>
  );
}

function Container62() {
  return (
    <div className="h-[44px] relative shrink-0 w-full" data-name="Container">
      <Container63 />
      <Container65 />
      <Container67 />
      <Container69 />
      <Container71 />
      <Container73 />
      <Container75 />
    </div>
  );
}

function ContainerMargin4() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container (margin)">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[4px] relative size-full">
        <Container62 />
      </div>
    </div>
  );
}

function Container15() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start p-[16px] relative size-full">
        <ContainerMargin />
        <ContainerMargin1 />
        <ContainerMargin2 />
        <ContainerMargin3 />
        <ContainerMargin4 />
      </div>
    </div>
  );
}

function Container14() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container">
      <div aria-hidden className="absolute border-[#f1f5f9] border-solid border-t inset-0 pointer-events-none" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-px relative size-full">
        <Container15 />
      </div>
    </div>
  );
}

function Container2() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container">
      <div aria-hidden className="absolute border-[#f1f5f9] border-solid border-t inset-0 pointer-events-none" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-px relative size-full">
        <Container3 />
        <Container14 />
      </div>
    </div>
  );
}

export default function PeriodCard() {
  return (
    <div className="bg-white relative rounded-[16px] size-full" data-name="PeriodCard">
      <div className="content-stretch flex flex-col items-start overflow-clip p-px relative rounded-[inherit] size-full">
        <Button />
        <Container2 />
      </div>
      <div aria-hidden className="absolute border border-[#e2e8f0] border-solid inset-0 pointer-events-none rounded-[16px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.06)]" />
    </div>
  );
}