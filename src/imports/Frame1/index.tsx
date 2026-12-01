function Container() {
  return (
    <div className="bg-[#fef3c7] content-stretch flex flex-col items-center px-[6px] py-[2px] relative rounded-[16777200px] shrink-0" data-name="Container">
      <p className="[word-break:break-word] font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[16px] not-italic relative shrink-0 text-[#374151] text-[12px] text-center whitespace-nowrap">Unsubmitted</p>
    </div>
  );
}

function Container1() {
  return (
    <div className="bg-[#c73d26] content-stretch flex flex-col items-center px-[6px] py-[2px] relative rounded-[16777200px] shrink-0" data-name="Container">
      <p className="[word-break:break-word] font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[16px] not-italic relative shrink-0 text-[12px] text-center text-white whitespace-nowrap">Late</p>
    </div>
  );
}

function Frame1() {
  return (
    <div className="content-stretch flex items-start relative shrink-0">
      <Container1 />
    </div>
  );
}

function Container2() {
  return (
    <div className="bg-[#dcfce7] content-stretch flex flex-col items-center px-[6px] py-[2px] relative rounded-[16777200px] shrink-0" data-name="Container">
      <p className="[word-break:break-word] font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[16px] not-italic relative shrink-0 text-[#374151] text-[12px] text-center whitespace-nowrap">Submitted</p>
    </div>
  );
}

function Container3() {
  return (
    <div className="bg-[#c73d26] content-stretch flex flex-col items-center px-[6px] py-[2px] relative rounded-[16777200px] shrink-0" data-name="Container">
      <p className="[word-break:break-word] font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[16px] not-italic relative shrink-0 text-[12px] text-center text-white whitespace-nowrap">Incomplete</p>
    </div>
  );
}

export default function Frame() {
  return (
    <div className="content-stretch flex flex-col gap-[14px] items-start relative size-full">
      <Container />
      <Frame1 />
      <Container2 />
      <Container3 />
    </div>
  );
}