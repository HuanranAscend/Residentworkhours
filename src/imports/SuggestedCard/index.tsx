import svgPaths from "./svg-gagxw64jqt";

function Paragraph() {
  return (
    <div className="h-[19.5px] relative shrink-0 w-[136.32px]" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[19.5px] left-0 not-italic text-[13px] text-black top-px tracking-[0.65px] uppercase whitespace-nowrap">Suggested Entry</p>
      </div>
    </div>
  );
}

function Text() {
  return (
    <div className="bg-[#e3f0fd] h-[20px] relative rounded-[16777200px] shrink-0 w-[42.57px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[16px] left-[6px] not-italic text-[#275a90] text-[12px] top-[2.5px] whitespace-nowrap">1 of 2</p>
      </div>
    </div>
  );
}

function Container1() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-between relative size-full">
        <Paragraph />
        <Text />
      </div>
    </div>
  );
}

function Paragraph1() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[21px] not-italic relative shrink-0 text-[#6b7280] text-[14px] whitespace-nowrap">Assignment</p>
      </div>
    </div>
  );
}

function Text1() {
  return (
    <div className="h-[21px] relative shrink-0 w-[211px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid overflow-clip relative rounded-[inherit] size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[21px] left-0 not-italic text-[#111827] text-[14px] top-0 whitespace-nowrap">NICU</p>
      </div>
    </div>
  );
}

function Icon() {
  return (
    <div className="relative shrink-0 size-[16px]" data-name="Icon">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g id="Icon">
          <path d="M4 6L8 10L12 6" id="Vector" stroke="var(--stroke-0, #9CA3AF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
        </g>
      </svg>
    </div>
  );
}

function IconMargin() {
  return (
    <div className="relative shrink-0" data-name="Icon (margin)">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-start pl-[6px] relative size-full">
        <Icon />
      </div>
    </div>
  );
}

function Button() {
  return (
    <div className="bg-white content-stretch flex h-[48px] items-center justify-between px-[15px] py-px relative rounded-[10px] shrink-0 w-[263px]" data-name="Button">
      <div aria-hidden className="absolute border border-[#d1d5db] border-solid inset-0 pointer-events-none rounded-[10px]" />
      <Text1 />
      <IconMargin />
    </div>
  );
}

function ButtonMargin() {
  return (
    <div className="relative shrink-0" data-name="Button (margin)">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[6px] relative size-full">
        <Button />
      </div>
    </div>
  );
}

function AssignmentDropdown() {
  return (
    <div className="relative shrink-0 w-full" data-name="AssignmentDropdown">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <Paragraph1 />
        <ButtonMargin />
      </div>
    </div>
  );
}

function Paragraph2() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[21px] not-italic relative shrink-0 text-[#6b7280] text-[14px] whitespace-nowrap">Site</p>
      </div>
    </div>
  );
}

function Text2() {
  return (
    <div className="h-[21px] relative shrink-0 w-[211px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid overflow-clip relative rounded-[inherit] size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[21px] left-0 not-italic text-[#111827] text-[14px] top-0 whitespace-nowrap">Main Hospital</p>
      </div>
    </div>
  );
}

function Icon1() {
  return (
    <div className="relative shrink-0 size-[16px]" data-name="Icon">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g id="Icon">
          <path d="M4 6L8 10L12 6" id="Vector" stroke="var(--stroke-0, #9CA3AF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
        </g>
      </svg>
    </div>
  );
}

function IconMargin1() {
  return (
    <div className="relative shrink-0" data-name="Icon (margin)">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-start pl-[6px] relative size-full">
        <Icon1 />
      </div>
    </div>
  );
}

function Button1() {
  return (
    <div className="bg-white content-stretch flex h-[48px] items-center justify-between px-[15px] py-px relative rounded-[10px] shrink-0 w-[263px]" data-name="Button">
      <div aria-hidden className="absolute border border-[#d1d5db] border-solid inset-0 pointer-events-none rounded-[10px]" />
      <Text2 />
      <IconMargin1 />
    </div>
  );
}

function ButtonMargin1() {
  return (
    <div className="relative shrink-0" data-name="Button (margin)">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[6px] relative size-full">
        <Button1 />
      </div>
    </div>
  );
}

function FieldDropdown() {
  return (
    <div className="relative shrink-0 w-full" data-name="FieldDropdown">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <Paragraph2 />
        <ButtonMargin1 />
      </div>
    </div>
  );
}

function Paragraph3() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[21px] not-italic relative shrink-0 text-[#6b7280] text-[14px] whitespace-nowrap">Hours Type</p>
      </div>
    </div>
  );
}

function Text3() {
  return (
    <div className="h-[21px] relative shrink-0 w-[211px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid overflow-clip relative rounded-[inherit] size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[21px] left-0 not-italic text-[#111827] text-[14px] top-0 whitespace-nowrap">Standard</p>
      </div>
    </div>
  );
}

function Icon2() {
  return (
    <div className="relative shrink-0 size-[16px]" data-name="Icon">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 16">
        <g id="Icon">
          <path d="M4 6L8 10L12 6" id="Vector" stroke="var(--stroke-0, #9CA3AF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.33333" />
        </g>
      </svg>
    </div>
  );
}

function IconMargin2() {
  return (
    <div className="relative shrink-0" data-name="Icon (margin)">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-start pl-[6px] relative size-full">
        <Icon2 />
      </div>
    </div>
  );
}

function Button2() {
  return (
    <div className="bg-white content-stretch flex h-[48px] items-center justify-between px-[15px] py-px relative rounded-[10px] shrink-0 w-[263px]" data-name="Button">
      <div aria-hidden className="absolute border border-[#d1d5db] border-solid inset-0 pointer-events-none rounded-[10px]" />
      <Text3 />
      <IconMargin2 />
    </div>
  );
}

function ButtonMargin2() {
  return (
    <div className="relative shrink-0 w-full" data-name="Button (margin)">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[6px] relative size-full">
        <Button2 />
      </div>
    </div>
  );
}

function Container2() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <Paragraph3 />
        <ButtonMargin2 />
      </div>
    </div>
  );
}

function CheckInSelectionForm() {
  return (
    <div className="h-[273px] relative shrink-0 w-[263px]" data-name="CheckInSelectionForm">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[16px] items-start pt-[16px] relative size-full">
        <AssignmentDropdown />
        <FieldDropdown />
        <Container2 />
      </div>
    </div>
  );
}

function Paragraph4() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Medium',sans-serif] font-medium leading-[20px] not-italic relative shrink-0 text-[#111827] text-[14px] whitespace-nowrap">Time</p>
      </div>
    </div>
  );
}

function NumberInputHours() {
  return (
    <div className="h-[20px] relative shrink-0 w-[9px]" data-name="Number Input - Hours">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start justify-center overflow-clip relative rounded-[inherit] size-full">
        <p className="[word-break:break-word] font-['Menlo:Regular',sans-serif] leading-[20px] not-italic relative shrink-0 text-[#0f172b] text-[14px] text-center w-full">7</p>
      </div>
    </div>
  );
}

function Text4() {
  return (
    <div className="h-[20px] relative shrink-0 w-[4.039px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#45556c] text-[14px] top-[0.5px] whitespace-nowrap">:</p>
      </div>
    </div>
  );
}

function TextInputMinutes() {
  return (
    <div className="h-[20px] relative shrink-0 w-[32px]" data-name="Text Input - Minutes">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start justify-center overflow-clip relative rounded-[inherit] size-full">
        <p className="[word-break:break-word] font-['Menlo:Regular',sans-serif] leading-[20px] not-italic relative shrink-0 text-[#0f172b] text-[14px] text-center w-full">00</p>
      </div>
    </div>
  );
}

function ButtonToggleAmPm() {
  return (
    <div className="bg-[#f1f5f9] content-stretch flex items-center justify-center min-h-[44px] min-w-[44px] relative rounded-[4px] shrink-0 w-[44px]" data-name="Button - Toggle AM/PM">
      <p className="[word-break:break-word] font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[16px] not-italic relative shrink-0 text-[#1b3950] text-[12px] text-center whitespace-nowrap">AM</p>
    </div>
  );
}

function ButtonToggleAmPmMargin() {
  return (
    <div className="relative shrink-0" data-name="Button - Toggle AM/PM (margin)">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-start pl-[4px] relative size-full">
        <ButtonToggleAmPm />
      </div>
    </div>
  );
}

function TimeInput() {
  return (
    <div className="bg-white relative rounded-[12px] shrink-0 w-full" data-name="TimeInput12">
      <div aria-hidden className="absolute border border-[#e2e8f0] border-solid inset-0 pointer-events-none rounded-[12px]" />
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex gap-[2px] items-center px-[13px] py-[11px] relative size-full">
          <NumberInputHours />
          <Text4 />
          <TextInputMinutes />
          <ButtonToggleAmPmMargin />
        </div>
      </div>
    </div>
  );
}

function TimeInput12Margin() {
  return (
    <div className="content-stretch flex flex-[1_0_0] flex-col items-center min-w-px pt-[6px] relative" data-name="TimeInput12 (margin)">
      <TimeInput />
    </div>
  );
}

function NumberInputHours1() {
  return (
    <div className="h-[20px] relative shrink-0" data-name="Number Input - Hours">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start justify-center overflow-clip relative rounded-[inherit] size-full">
        <p className="[word-break:break-word] font-['Menlo:Regular',sans-serif] leading-[20px] not-italic relative shrink-0 text-[#0f172b] text-[14px] text-center whitespace-nowrap">1</p>
      </div>
    </div>
  );
}

function Text5() {
  return (
    <div className="h-[20px] relative shrink-0 w-[4.039px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[20px] left-0 not-italic text-[#45556c] text-[14px] top-[0.5px] whitespace-nowrap">:</p>
      </div>
    </div>
  );
}

function TextInputMinutes1() {
  return (
    <div className="h-[20px] relative shrink-0 w-[32px]" data-name="Text Input - Minutes">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start justify-center overflow-clip relative rounded-[inherit] size-full">
        <p className="[word-break:break-word] font-['Menlo:Regular',sans-serif] leading-[20px] not-italic relative shrink-0 text-[#0f172b] text-[14px] text-center w-full">00</p>
      </div>
    </div>
  );
}

function ButtonToggleAmPm1() {
  return (
    <div className="bg-[#f1f5f9] content-stretch flex items-center justify-center min-h-[44px] min-w-[44px] relative rounded-[4px] shrink-0 w-[44px]" data-name="Button - Toggle AM/PM">
      <p className="[word-break:break-word] font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[16px] not-italic relative shrink-0 text-[#1b3950] text-[12px] text-center whitespace-nowrap">PM</p>
    </div>
  );
}

function ButtonToggleAmPmMargin1() {
  return (
    <div className="relative shrink-0" data-name="Button - Toggle AM/PM (margin)">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-start pl-[4px] relative size-full">
        <ButtonToggleAmPm1 />
      </div>
    </div>
  );
}

function TimeInput1() {
  return (
    <div className="bg-white flex-[213.844_0_0] min-w-px relative rounded-[12px]" data-name="TimeInput12">
      <div aria-hidden className="absolute border border-[#e2e8f0] border-solid inset-0 pointer-events-none rounded-[12px]" />
      <div className="flex flex-row items-center size-full">
        <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[2px] items-center px-[13px] py-[11px] relative size-full">
          <NumberInputHours1 />
          <Text5 />
          <TextInputMinutes1 />
          <ButtonToggleAmPmMargin1 />
        </div>
      </div>
    </div>
  );
}

function Container4() {
  return (
    <div className="content-stretch flex flex-[1_0_0] items-center min-w-px pt-[6px] relative" data-name="Container">
      <TimeInput1 />
    </div>
  );
}

function Frame() {
  return (
    <div className="relative shrink-0 w-full">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[8px] items-start relative size-full">
        <TimeInput12Margin />
        <Container4 />
      </div>
    </div>
  );
}

function Icon3() {
  return (
    <div className="relative shrink-0 size-[14px]" data-name="Icon">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14 14">
        <g clipPath="url(#clip0_3292_1262)" id="Icon">
          <path d={svgPaths.pc012c00} id="Vector" stroke="var(--stroke-0, #9CA3AF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.16667" />
          <path d="M7 3.5V7L9.33333 8.16667" id="Vector_2" stroke="var(--stroke-0, #9CA3AF)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.16667" />
        </g>
        <defs>
          <clipPath id="clip0_3292_1262">
            <rect fill="white" height="14" width="14" />
          </clipPath>
        </defs>
      </svg>
    </div>
  );
}

function Text6() {
  return (
    <div className="h-[20px] relative shrink-0 w-[81.031px]" data-name="Text">
      <p className="[word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[0] left-0 not-italic text-[#6b7280] text-[14px] top-[0.5px] whitespace-nowrap">
        <span className="leading-[20px]">{`Duration: `}</span>
        <span className="leading-[20px] text-[#111827]">6h</span>
      </p>
    </div>
  );
}

function Frame1() {
  return (
    <div className="relative shrink-0">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[6px] items-center relative size-full">
        <Icon3 />
        <Text6 />
      </div>
    </div>
  );
}

function Handle() {
  return <div className="bg-[#dfe2e2] flex-[1_0_0] h-[14px] min-w-px relative rounded-[9999px]" data-name="Handle" />;
}

function HandleShape() {
  return <div className="-translate-y-1/2 absolute bg-[#869597] left-0 rounded-[24px] size-[20px] top-1/2" data-name="Handle shape" />;
}

function Controller() {
  return (
    <div className="content-stretch flex h-[20px] items-center relative shrink-0 w-[36px]" data-name="Controller">
      <Handle />
      <HandleShape />
    </div>
  );
}

function Container5() {
  return (
    <div className="h-[28px] relative shrink-0 w-[263px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-between pt-[8px] relative size-full">
        <Frame1 />
        <div className="h-[20px] relative shrink-0" data-name="Switch">
          <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[8px] items-center relative size-full">
            <Controller />
            <div className="[word-break:break-word] flex flex-col font-['Inter:Regular',sans-serif] font-normal justify-center leading-[0] not-italic relative shrink-0 text-[#334041] text-[14px] whitespace-nowrap">
              <p className="leading-[16px]">Next day</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Container3() {
  return (
    <div className="relative shrink-0 w-[263px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[8px] items-start pt-[16px] relative size-full">
        <Paragraph4 />
        <Frame />
        <Container5 />
      </div>
    </div>
  );
}

function Container() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start px-[14px] py-[12px] relative size-full">
        <Container1 />
        <CheckInSelectionForm />
        <Container3 />
      </div>
    </div>
  );
}

function Icon4() {
  return (
    <div className="relative shrink-0 size-[14px]" data-name="Icon">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14 14">
        <g id="Icon">
          <path d="M10.5 3.5L3.5 10.5" id="Vector" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.16667" />
          <path d="M3.5 3.5L10.5 10.5" id="Vector_2" stroke="var(--stroke-0, black)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.16667" />
        </g>
      </svg>
    </div>
  );
}

function Text7() {
  return (
    <div className="h-[20px] relative shrink-0 w-[51.32px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 [word-break:break-word] absolute font-['Inter:Regular',sans-serif] font-normal leading-[20px] left-[26.5px] not-italic text-[14px] text-black text-center top-[0.5px] whitespace-nowrap">Dismiss</p>
      </div>
    </div>
  );
}

function Button3() {
  return (
    <div className="absolute content-stretch flex gap-[4px] items-center justify-center left-0 pr-px py-[10px] top-px w-[145.5px]" data-name="Button">
      <div aria-hidden className="absolute border-[#f1f5f9] border-r border-solid inset-0 pointer-events-none" />
      <Icon4 />
      <Text7 />
    </div>
  );
}

function Icon5() {
  return (
    <div className="relative shrink-0 size-[14px]" data-name="Icon">
      <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 14 14">
        <g id="Icon">
          <path d={svgPaths.p3de7e600} id="Vector" stroke="var(--stroke-0, #275A90)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.16667" />
        </g>
      </svg>
    </div>
  );
}

function Text8() {
  return (
    <div className="h-[20px] relative shrink-0 w-[54.891px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="-translate-x-1/2 [word-break:break-word] absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[20px] left-[27.5px] not-italic text-[#275a90] text-[14px] text-center top-[0.5px] whitespace-nowrap">Confirm</p>
      </div>
    </div>
  );
}

function Button4() {
  return (
    <div className="absolute content-stretch flex gap-[4px] items-center justify-center left-[145.5px] py-[10px] top-px w-[145.5px]" data-name="Button">
      <Icon5 />
      <Text8 />
    </div>
  );
}

function Container6() {
  return (
    <div className="h-[41px] relative shrink-0 w-full" data-name="Container">
      <div aria-hidden className="absolute border-[#f1f5f9] border-solid border-t inset-0 pointer-events-none" />
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <Button3 />
        <Button4 />
      </div>
    </div>
  );
}

export default function SuggestedCard() {
  return (
    <div className="bg-white relative rounded-[16px] size-full" data-name="SuggestedCard">
      <div className="content-stretch flex flex-col items-start overflow-clip p-px relative rounded-[inherit] size-full">
        <Container />
        <Container6 />
      </div>
      <div aria-hidden className="absolute border border-[#e2e8f0] border-solid inset-0 pointer-events-none rounded-[16px] shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]" />
    </div>
  );
}