import svgPaths from "./svg-unclczrept";

function Group() {
  return (
    <div className="absolute contents left-[114px] not-italic text-black top-[1249px]">
      <p className="absolute font-['Inter:Medium',sans-serif] font-medium h-[66px] leading-[normal] left-[114px] text-[18px] top-[1249px] w-[388px]">This is large body copy. It is used to bring attention to small amounts of text like data or intro paragraphs.</p>
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal h-[66px] leading-[1.4] left-[114px] text-[16px] top-[1356px] w-[388px]">This is default body copy. It is used for the main content and should start at 1em (16px) for readability.</p>
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal h-[66px] leading-[19px] left-[114px] text-[14px] top-[1453px] w-[388px]">This is small body copy. It should be used for supporting content or helper text within the UI.</p>
    </div>
  );
}

function StatusText() {
  return (
    <div className="content-stretch flex items-center justify-center py-px relative rounded-[8px] shrink-0" data-name="Status text">
      <p className="font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[#333] text-[14px] whitespace-nowrap">Status</p>
    </div>
  );
}

function Content() {
  return (
    <div className="content-stretch flex gap-[5px] items-center justify-center py-px relative rounded-[8px] shrink-0" data-name="Content">
      <div className="relative shrink-0 size-[16px]" data-name="Leading Icon">
        <div className="absolute inset-[12.5%]" data-name="Primary">
          <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 12 12">
            <path d={svgPaths.p182d7300} fill="var(--fill-0, #58595B)" id="Primary" />
          </svg>
        </div>
      </div>
      <StatusText />
    </div>
  );
}

function StatusText1() {
  return (
    <div className="content-stretch flex items-center justify-center py-px relative rounded-[8px] shrink-0" data-name="Status text">
      <p className="font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[#333] text-[14px] whitespace-nowrap">Status</p>
    </div>
  );
}

function Content1() {
  return (
    <div className="content-stretch flex gap-[5px] items-center justify-center py-px relative rounded-[8px] shrink-0" data-name="Content">
      <div className="relative shrink-0 size-[16px]" data-name="Leading Icon">
        <div className="absolute inset-[12.5%]" data-name="Primary">
          <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 12 12">
            <path d={svgPaths.p182d7300} fill="var(--fill-0, #58595B)" id="Primary" />
          </svg>
        </div>
      </div>
      <StatusText1 />
    </div>
  );
}

function StatusText2() {
  return (
    <div className="content-stretch flex items-center justify-center py-px relative rounded-[8px] shrink-0" data-name="Status text">
      <p className="font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[#333] text-[14px] whitespace-nowrap">Status</p>
    </div>
  );
}

function Content2() {
  return (
    <div className="content-stretch flex gap-[5px] items-center justify-center py-px relative rounded-[8px] shrink-0" data-name="Content">
      <div className="relative shrink-0 size-[16px]" data-name="Leading Icon">
        <div className="absolute inset-[12.5%]" data-name="Primary">
          <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 12 12">
            <path d={svgPaths.p182d7300} fill="var(--fill-0, #58595B)" id="Primary" />
          </svg>
        </div>
      </div>
      <StatusText2 />
    </div>
  );
}

function Color() {
  return <div className="absolute bg-[#2c84c1] left-[741px] rounded-[4px] size-[100px] top-[460px]" data-name="Color" />;
}

function Color1() {
  return <div className="absolute bg-[#fda100] left-[741px] rounded-[4px] size-[100px] top-[580px]" data-name="Color" />;
}

function Color2() {
  return <div className="absolute bg-[#62a70f] left-[855px] rounded-[4px] size-[100px] top-[580px]" data-name="Color" />;
}

function Color3() {
  return <div className="absolute bg-[#ffc20e] left-[1024px] rounded-[4px] size-[100px] top-[460px]" data-name="Color" />;
}

function Color4() {
  return <div className="absolute bg-[#58595b] left-[742px] rounded-[4px] size-[100px] top-[700px]" data-name="Color" />;
}

function Color5() {
  return <div className="absolute bg-[#e1e0dd] left-[853px] rounded-[4px] size-[100px] top-[700px]" data-name="Color" />;
}

function Color6() {
  return <div className="absolute bg-[#00548b] left-[120px] rounded-[4px] size-[100px] top-[12px]" data-name="Color" />;
}

function Color7() {
  return <div className="absolute bg-[#1b3950] left-[12px] rounded-[4px] size-[100px] top-[13px]" data-name="Color" />;
}

function Frame() {
  return (
    <div className="absolute bg-[#f2f2f2] h-[126px] left-[732px] overflow-clip rounded-[12px] top-[317px] w-[743px]">
      <Color6 />
      <Color7 />
      <div className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[0] left-[265px] not-italic text-[16px] text-black top-[38px] whitespace-nowrap">
        <p className="leading-[20px] mb-0">Rail navigation</p>
        <p className="leading-[20px]">Primary Actions</p>
      </div>
      <div className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[0] left-[424px] not-italic text-[#e11515] text-[14px] top-[24px] whitespace-nowrap">
        <p className="leading-[20px] mb-0 whitespace-pre">*Note for variables: How blues are</p>
        <p className="leading-[20px] mb-0 whitespace-pre">{`used within mocks may not be finalized. `}</p>
        <p className="leading-[20px] mb-0 whitespace-pre">eg; dark blue used for nav, lighter blue used</p>
        <p className="leading-[20px] whitespace-pre">for primary action buttons. Need to confirm.</p>
      </div>
    </div>
  );
}

function FontFamilies() {
  return (
    <div className="absolute bg-[#f0f0f0] content-stretch flex flex-col font-['Plus_Jakarta_Sans:Regular',sans-serif] font-normal items-start leading-[normal] left-[113px] p-[16px] rounded-[8px] text-[20px] text-black top-[256px] w-[324px]" data-name="Font Families">
      <p className="h-[28px] relative shrink-0 w-full">{`Headers: Roboto `}</p>
      <p className="h-[28px] relative shrink-0 w-full">Body: Inter</p>
    </div>
  );
}

export default function NewMedicine() {
  return (
    <div className="bg-white relative size-full" data-name="New Medicine">
      <p className="absolute font-['Work_Sans:Medium',sans-serif] font-medium leading-[normal] left-[651px] text-[#333] text-[12px] top-[372px] tracking-[0.24px] whitespace-nowrap">Primary</p>
      <p className="absolute font-['Work_Sans:Medium',sans-serif] font-medium leading-[normal] left-[651px] text-[#333] text-[12px] top-[503px] tracking-[0.24px] whitespace-nowrap">Secondary</p>
      <p className="absolute font-['Work_Sans:Medium',sans-serif] font-medium leading-[normal] left-[651px] text-[#333] text-[12px] top-[623px] tracking-[0.24px] whitespace-nowrap">Tertiary</p>
      <p className="absolute font-['Work_Sans:Medium',sans-serif] font-medium leading-[normal] left-[651px] text-[#333] text-[12px] top-[743px] tracking-[0.24px] whitespace-nowrap">Neutral</p>
      <div className="absolute font-['Inter:Regular',sans-serif] font-normal h-[182px] leading-[0] left-[60px] not-italic text-[0px] text-black top-[39px] w-[1111px]">
        <p className="leading-[normal] mb-0 text-[60px]">New Med UI Kit</p>
        <p className="leading-[normal] text-[#555] text-[40px]">(MedHub, BoardVitals)</p>
      </div>
      <p className="absolute font-['Plus_Jakarta_Sans:Medium',sans-serif] font-medium leading-[32px] left-[646px] text-[#555] text-[24px] top-[272px] tracking-[-0.2px] whitespace-nowrap" style={{ fontFeatureSettings: "'liga' 0" }}>
        Color Palette
      </p>
      <p className="absolute font-['Plus_Jakarta_Sans:Medium',sans-serif] font-medium leading-[32px] left-[649px] text-[#555] text-[24px] top-[872px] tracking-[-0.2px] whitespace-nowrap" style={{ fontFeatureSettings: "'liga' 0" }}>
        Buttons
      </p>
      <p className="absolute font-['Plus_Jakarta_Sans:Medium',sans-serif] font-medium leading-[32px] left-[649px] text-[#555] text-[24px] top-[1633px] tracking-[-0.2px] whitespace-nowrap" style={{ fontFeatureSettings: "'liga' 0" }}>
        Badges
      </p>
      <p className="absolute font-['Plus_Jakarta_Sans:Medium',sans-serif] font-medium leading-[32px] left-[649px] text-[#555] text-[24px] top-[1422px] tracking-[-0.2px] whitespace-nowrap" style={{ fontFeatureSettings: "'liga' 0" }}>
        Tabs
      </p>
      <p className="absolute font-['Plus_Jakarta_Sans:Medium',sans-serif] font-medium leading-[32px] left-[647px] text-[#555] text-[24px] top-[1217px] tracking-[-0.2px] whitespace-nowrap" style={{ fontFeatureSettings: "'liga' 0" }}>
        Toggles
      </p>
      <p className="absolute font-['Plus_Jakarta_Sans:Medium',sans-serif] font-medium leading-[32px] left-[113px] text-[#555] text-[24px] top-[201px] tracking-[-0.2px] whitespace-nowrap" style={{ fontFeatureSettings: "'liga' 0" }}>
        Typography
      </p>
      <p className="absolute font-['Work_Sans:Medium',sans-serif] font-medium leading-[normal] left-[659px] text-[#333] text-[12px] top-[965px] tracking-[0.24px] whitespace-nowrap">buttons</p>
      <p className="absolute font-['Work_Sans:Medium',sans-serif] font-medium leading-[normal] left-[755px] text-[#333] text-[12px] top-[967px] tracking-[0.24px] whitespace-nowrap">primary</p>
      <p className="absolute font-['Work_Sans:Medium',sans-serif] font-medium leading-[normal] left-[743px] text-[#333] text-[12px] top-[1291px] tracking-[0.24px] whitespace-nowrap">selected</p>
      <p className="absolute font-['Work_Sans:Medium',sans-serif] font-medium leading-[normal] left-[829px] text-[#333] text-[12px] top-[1291px] tracking-[0.24px] whitespace-nowrap">default</p>
      <p className="absolute font-['Work_Sans:Medium',sans-serif] font-medium leading-[normal] left-[882px] text-[#333] text-[12px] top-[967px] tracking-[0.24px] whitespace-nowrap">secondary</p>
      <p className="absolute font-['Work_Sans:Medium',sans-serif] font-medium leading-[normal] left-[1018px] text-[#333] text-[12px] top-[967px] tracking-[0.24px] whitespace-nowrap">tertiary</p>
      <Group />
      <div className="absolute bg-[#e0f8e1] content-stretch flex h-[24px] items-center justify-center left-[730px] overflow-clip px-[12px] rounded-[4px] top-[1716px]" data-name="Badge/Status">
        <Content />
      </div>
      <div className="absolute bg-[#feeee2] content-stretch flex h-[24px] items-center justify-center left-[846px] overflow-clip px-[12px] rounded-[4px] top-[1718px]" data-name="Badge/Status">
        <Content1 />
      </div>
      <div className="absolute bg-[#ffe9e5] content-stretch flex h-[24px] items-center justify-center left-[966px] overflow-clip px-[12px] rounded-[4px] top-[1720px]" data-name="Badge/Status">
        <Content2 />
      </div>
      <Color />
      <Color1 />
      <Color2 />
      <Color3 />
      <Color4 />
      <Color5 />
      <p className="absolute font-['Roboto:Regular',sans-serif] font-normal leading-[1.6] left-[116px] text-[#333] text-[40px] top-[362px] tracking-[-0.8px] whitespace-nowrap" style={{ fontVariationSettings: "'wdth' 100" }}>
        Header 1
      </p>
      <p className="absolute font-['Roboto:Regular',sans-serif] font-normal leading-[normal] left-[118px] text-[#333] text-[24px] top-[463px] whitespace-nowrap" style={{ fontVariationSettings: "'wdth' 100" }}>
        Header 2
      </p>
      <p className="absolute font-['Roboto:SemiBold',sans-serif] font-semibold leading-[normal] left-[118px] text-[#333] text-[20px] top-[537px] tracking-[-0.4px] w-[101px]" style={{ fontVariationSettings: "'wdth' 100" }}>
        Header 3
      </p>
      <p className="absolute font-['Roboto:Medium',sans-serif] font-medium leading-[normal] left-[117px] text-[#333] text-[18px] top-[608px] whitespace-nowrap" style={{ fontVariationSettings: "'wdth' 100" }}>
        Subtitle
      </p>
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[1.4] left-[119px] not-italic text-[#333] text-[16px] top-[675px] whitespace-nowrap">Body</p>
      <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[1.4] left-[118px] not-italic text-[#333] text-[16px] top-[742px] whitespace-nowrap">Body</p>
      <p className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[19px] left-[119px] not-italic text-[#333] text-[14px] top-[806px] whitespace-nowrap">Body 2</p>
      <p className="absolute font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[19px] left-[119px] not-italic text-[#333] text-[14px] top-[867px] whitespace-nowrap">Body 2</p>
      <p className="absolute font-['Inter:Bold',sans-serif] font-bold leading-[normal] left-[118px] not-italic text-[#676879] text-[10px] top-[928px] tracking-[0.9px] uppercase whitespace-nowrap">overline</p>
      <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[normal] left-[119px] not-italic text-[#333] text-[12px] top-[982px] tracking-[0.36px] whitespace-nowrap">Caption</p>
      <p className="absolute font-['Inter:Medium',sans-serif] font-medium leading-[normal] left-[118px] not-italic text-[#0e0e2c] text-[16px] top-[1039px] tracking-[0.32px] whitespace-nowrap">Button Text</p>
      <div className="-translate-y-full absolute flex flex-col font-['Inter:Medium',sans-serif] font-medium h-[32px] justify-end leading-[0] left-[119px] not-italic text-[#333] text-[16px] top-[1129px] w-[133px]">
        <p className="[text-decoration-skip-ink:none] decoration-solid leading-[1.2] underline">Link Text</p>
      </div>
      <div className="-translate-y-full absolute flex flex-col font-['Inter:Medium',sans-serif] font-medium h-[32px] justify-end leading-[0] left-[118px] not-italic text-[#333] text-[14px] top-[1187px] w-[133px]">
        <p className="[text-decoration-skip-ink:none] decoration-solid leading-[1.2] underline">Link Text</p>
      </div>
      <div className="absolute bg-[#275a90] content-stretch flex gap-[8px] h-[48px] items-center justify-center left-[742px] px-[16px] rounded-[12px] top-[1010px]" data-name="Button">
        <div aria-hidden="true" className="absolute border-0 border-[#275a90] border-solid inset-0 pointer-events-none rounded-[12px]" />
        <p className="font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[16px] text-center text-white tracking-[0.2px] whitespace-nowrap">Label</p>
      </div>
      <div className="absolute bg-[#275a90] content-stretch flex gap-[8px] h-[48px] items-center justify-center left-[742px] px-[16px] rounded-[12px] top-[1064px]" data-name="Button">
        <div aria-hidden="true" className="absolute border-0 border-[#275a90] border-solid inset-0 pointer-events-none rounded-[12px]" />
        <p className="font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[16px] text-center text-white tracking-[0.2px] whitespace-nowrap">Label</p>
      </div>
      <div className="absolute bg-[#fafcff] content-stretch flex gap-[8px] h-[48px] items-center justify-center left-[872px] px-[16px] rounded-[12px] top-[1008px]" data-name="Button">
        <div aria-hidden="true" className="absolute border-0 border-[#275a90] border-solid inset-0 pointer-events-none rounded-[12px]" />
        <p className="font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[#00548b] text-[16px] text-center tracking-[0.2px] whitespace-nowrap">Label</p>
      </div>
      <div className="absolute bg-[#fafcff] content-stretch flex gap-[8px] h-[48px] items-center justify-center left-[872px] px-[16px] rounded-[12px] top-[1062px]" data-name="Button">
        <div aria-hidden="true" className="absolute border-0 border-[#275a90] border-solid inset-0 pointer-events-none rounded-[12px]" />
        <p className="font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[#00548b] text-[16px] text-center tracking-[0.2px] whitespace-nowrap">Label</p>
      </div>
      <div className="absolute content-stretch flex gap-[8px] h-[48px] items-center justify-center left-[1004px] px-[16px] rounded-[12px] top-[1010px]" data-name="Button">
        <div aria-hidden="true" className="absolute border-0 border-[#fafcff] border-solid inset-0 pointer-events-none rounded-[12px]" />
        <p className="font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[#00548b] text-[16px] text-center tracking-[0.2px] whitespace-nowrap">Label</p>
      </div>
      <div className="absolute content-stretch flex gap-[8px] h-[48px] items-center justify-center left-[1004px] px-[16px] rounded-[12px] top-[1064px]" data-name="Button">
        <div aria-hidden="true" className="absolute border-0 border-[#fafcff] border-solid inset-0 pointer-events-none rounded-[12px]" />
        <p className="font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[#00548b] text-[16px] text-center tracking-[0.2px] whitespace-nowrap">Label</p>
      </div>
      <div className="absolute bg-white content-stretch flex h-[50px] items-center left-[724px] rounded-[99px] shadow-[0px_0px_3px_0px_rgba(0,0,0,0.12)] top-[1485px]" data-name="tabs pattern/3 tabs">
        <div className="bg-[#e3f0fd] content-stretch flex gap-[10px] h-[50px] items-center justify-center px-[16px] py-[8px] relative rounded-[99px] shrink-0" data-name="_tab variants">
          <p className="font-['Inter:Medium',sans-serif] font-medium leading-[20px] not-italic relative shrink-0 text-[#555] text-[16px] text-center whitespace-nowrap">Label</p>
        </div>
        <button className="bg-white content-stretch cursor-pointer flex gap-[10px] h-[50px] items-center justify-center px-[16px] py-[8px] relative rounded-[99px] shrink-0" data-name="_tab variants">
          <p className="font-['Inter:Medium',sans-serif] font-medium leading-[20px] not-italic relative shrink-0 text-[#555] text-[16px] text-center whitespace-nowrap">Label</p>
        </button>
        <button className="bg-white content-stretch cursor-pointer flex gap-[10px] h-[50px] items-center justify-center px-[16px] py-[8px] relative rounded-[99px] shrink-0" data-name="_tab variants">
          <p className="font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[#aaa] text-[16px] text-center whitespace-nowrap">Label Text</p>
        </button>
      </div>
      <div className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[0] left-[1151px] not-italic text-[16px] text-black top-[490px] whitespace-nowrap">
        <p className="leading-[20px] mb-0">Visual elements</p>
        <p className="leading-[20px]">only (icons/illustrations)</p>
      </div>
      <div className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[0] left-[855px] not-italic text-[16px] text-black top-[481px] whitespace-nowrap">
        <p className="leading-[20px] mb-0">Text Links</p>
        <p className="leading-[20px] mb-0">Clickable actions</p>
        <p className="leading-[20px]">Visual elements</p>
      </div>
      <div className="absolute font-['Inter:Regular',sans-serif] font-normal leading-[0] left-[978px] not-italic text-[16px] text-black top-[610px] whitespace-nowrap">
        <p className="leading-[20px] mb-0">These are used within logos only</p>
        <p className="leading-[20px]">(very limited if used within product)</p>
      </div>
      <div className="absolute content-stretch flex items-center left-[741px] top-[1330px]" data-name="_DEPRECATEDToggle/2 options">
        <div className="bg-[#275a90] content-stretch flex h-[36px] items-center justify-center px-[16px] relative rounded-bl-[8px] rounded-tl-[8px] shadow-[1px_1px_4px_0px_rgba(0,0,0,0.06)] shrink-0" data-name="Left Side Toggle">
          <p className="font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[#233132] text-[14px] text-center whitespace-nowrap">Item 1</p>
        </div>
        <button className="bg-white content-stretch cursor-pointer flex h-[36px] items-center justify-center px-[16px] relative rounded-br-[8px] rounded-tr-[8px] shrink-0" data-name="Right Side Toggle">
          <div aria-hidden="true" className="absolute border-0 border-[#dfe2e2] border-solid inset-0 pointer-events-none rounded-br-[8px] rounded-tr-[8px] shadow-[1px_1px_4px_0px_rgba(0,0,0,0.06)]" />
          <p className="font-['Inter:Regular',sans-serif] font-normal leading-[16px] not-italic relative shrink-0 text-[#334041] text-[14px] text-center whitespace-nowrap">Item 1</p>
        </button>
        <div className="absolute bg-[rgba(255,51,167,0.75)] h-[36px] left-0 top-0 w-[144px]" data-name="_Component Deprecated">
          <div aria-hidden="true" className="absolute border border-[#e13797] border-solid inset-0 pointer-events-none" />
          <div className="flex flex-row items-center justify-center size-full">
            <div className="content-stretch flex items-center justify-center px-[10px] py-[24px] relative size-full">
              <p className="flex-[1_0_0] font-['Inter:Bold',sans-serif] font-bold leading-[12px] min-h-px min-w-px not-italic relative text-[12px] text-center text-white tracking-[0.24px] whitespace-pre-wrap">
                {`Deprecated. `}
                <br aria-hidden="true" />
                Use “Toggle button”
              </p>
            </div>
          </div>
        </div>
      </div>
      <Frame />
      <FontFamilies />
    </div>
  );
}