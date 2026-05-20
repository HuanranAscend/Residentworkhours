export default function Button() {
  return (
    <div className="bg-[#fafcff] content-stretch flex gap-[8px] items-center justify-center px-[16px] relative rounded-[12px] size-full" data-name="Button">
      <div aria-hidden="true" className="absolute border border-[#275a90] border-solid inset-0 pointer-events-none rounded-[12px]" />
      <p className="font-['Inter:Medium',sans-serif] font-medium leading-[16px] not-italic relative shrink-0 text-[#00548b] text-[16px] text-center tracking-[0.2px] whitespace-nowrap">Label</p>
    </div>
  );
}