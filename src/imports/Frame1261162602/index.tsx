export default function Frame() {
  return (
    <div className="[word-break:break-word] content-stretch flex flex-col font-['Inter:Regular',sans-serif] font-normal gap-[40px] items-start not-italic relative size-full text-black">
      <p className="leading-[28px] min-w-full relative shrink-0 text-[20px] w-[min-content]">This is large body copy. It is used to bring attention to small amounts of text like data or intro paragraphs.</p>
      <p className="leading-[24px] relative shrink-0 text-[16px] w-[360px]">This is regular body copy. It is used for the main content and should start at 16px.</p>
      <p className="leading-[20px] relative shrink-0 text-[14px] w-[360px]">This is small body copy. It is used for the helper text as well as text that offers support to the main body copy, it should not be used as the main text size.</p>
    </div>
  );
}