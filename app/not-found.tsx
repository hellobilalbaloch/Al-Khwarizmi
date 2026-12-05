import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[calc(100vh-68px)] flex-col bg-[#F8F8F7]">
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="text-[36px] font-bold tracking-[-0.025em] text-[#0B2239] sm:text-[48px]">
          Page not found
        </h1>

        <p className="mt-3 text-[16px] leading-relaxed text-[#475569] sm:text-[18px]">
          That page doesn&apos;t exist, or it moved.
        </p>

        <Link
          href="/"
          className="mt-6 inline-block text-[15px] font-semibold text-[#0B2239] transition-colors hover:text-[#475569]"
        >
          Go to the home page
        </Link>
      </main>


    </div>
  );
}