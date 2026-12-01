export default function Frame() {
  return (
    <div className="[word-break:break-word] content-stretch flex flex-col gap-[40px] items-start relative size-full text-black">
      <p className="font-['Plus_Jakarta_Sans:Regular',sans-serif] font-normal leading-[42px] relative shrink-0 text-[40px] tracking-[-0.2px] w-full" style={{ fontFeatureSettings: '"liga" 0' }}>
        Title
      </p>
      <p className="font-['Plus_Jakarta_Sans:Regular',sans-serif] font-normal leading-[36px] relative shrink-0 text-[32px] tracking-[-0.2px] w-full" style={{ fontFeatureSettings: '"liga" 0' }}>
        Large Heading
      </p>
      <p className="font-['Plus_Jakarta_Sans:Medium',sans-serif] font-medium leading-[32px] relative shrink-0 text-[24px] tracking-[-0.2px] w-full" style={{ fontFeatureSettings: '"liga" 0' }}>
        Medium Heading
      </p>
      <p className="font-['Plus_Jakarta_Sans:Medium',sans-serif] font-medium leading-[28px] relative shrink-0 text-[20px] w-full" style={{ fontFeatureSettings: '"liga" 0' }}>
        Small Heading
      </p>
      <p className="font-['Inter:Medium',sans-serif] font-medium leading-[20px] not-italic relative shrink-0 text-[16px] w-full">Body - medium</p>
      <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[20px] not-italic relative shrink-0 text-[16px] w-full">Body - strong</p>
      <p className="font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[16px] w-full">Body</p>
      <p className="font-['Inter:Regular',sans-serif] font-normal leading-[16px] not-italic relative shrink-0 text-[14px] w-full">Body - small</p>
      <p className="font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[14px] w-full">Body - small - medium</p>
      <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[16px] not-italic relative shrink-0 text-[14px] w-full">Body - small - strong</p>
      <p className="font-['Inter:Regular',sans-serif] font-normal leading-[16px] not-italic relative shrink-0 text-[14px] tracking-[0.2px] w-full">Caption - light</p>
      <p className="font-['Inter:Bold',sans-serif] font-bold leading-[14px] not-italic relative shrink-0 text-[14px] tracking-[0.8px] uppercase w-full">overline</p>
      <p className="font-['Inter:Regular',sans-serif] font-normal leading-[16px] not-italic relative shrink-0 text-[16px] w-full">Menu item - unselected</p>
      <p className="font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[16px] not-italic relative shrink-0 text-[16px] w-full">Menu item - selected</p>
      <p className="font-['Inter:Medium',sans-serif] font-medium leading-[12px] not-italic relative shrink-0 text-[12px] tracking-[0.4px] w-full">Microcopy</p>
      <p className="font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[16px] tracking-[0.2px] w-full">Button text</p>
      <p className="font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[14px] tracking-[0.2px] w-full">Caption</p>
      <p className="font-['Inter:Medium',sans-serif] font-medium leading-[14px] not-italic relative shrink-0 text-[14px] w-full">Button text - small</p>
      <p className="[text-decoration-skip-ink:none] [text-underline-position:from-font] decoration-from-font decoration-solid font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[14px] underline w-full">Link - small</p>
      <p className="font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] w-full">Label</p>
      <p className="[text-decoration-skip-ink:none] [text-underline-position:from-font] decoration-from-font decoration-solid font-['Inter:Medium',sans-serif] font-medium leading-[20px] not-italic relative shrink-0 text-[16px] underline w-full">Link</p>
    </div>
  );
}