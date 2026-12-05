import React from "react";

const approachPoints = [
  {
    title: "Formulas are taught before intuition",
    description:
      "Students end up memorizing rules and procedures without seeing why they hold. Once an unfamiliar problem appears, rote steps break down.",
  },
  {
    title: "Syllabi stop at exam checklists",
    description:
      "Treating mathematics as a race through prescribed exercises leaves gaps in reasoning, edge-case thinking, and connections between ideas.",
  },
  {
    title: "Abstractions feel disconnected from reality",
    description:
      "When definitions and structures are taught in isolation, learners struggle to see how mathematical reasoning shapes science, engineering, and inquiry.",
  },
];

export default function ApproachSection() {
  return (
    <section
      id="about"
      className="w-full scroll-mt-24 overflow-x-clip border-t border-[#E5E7EB] bg-[#F8F8F7] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Two-column editorial split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <h2 className="text-[32px] font-bold leading-[1.12] tracking-[-0.025em] text-[#0B2239] sm:text-[40px]">
              Our approach to mathematics.
            </h2>

            <p className="mt-4 max-w-md text-[15px] leading-[1.65] text-[#475569] sm:text-[16px]">
              The problem is rarely the subject itself. It is how concepts are
              introduced, connected, and tested against genuine reasoning.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="divide-y divide-[#E5E7EB] border-b border-[#E5E7EB]">
              {approachPoints.map((point) => (
                <div key={point.title} className="py-6 first:pt-0 sm:py-7">
                  <h3 className="text-[17px] font-semibold tracking-tight text-[#0B2239] sm:text-[18px]">
                    {point.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-[1.65] text-[#475569]">
                    {point.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Our guiding principle */}
        <div className="mt-14 border-t border-[#E5E7EB] pt-12 sm:mt-16 sm:pt-14">
          <p className="text-[13px] font-semibold uppercase tracking-wider text-[#475569]">
            Our guiding principle
          </p>

          <p className="mt-4 max-w-4xl text-[22px] font-medium leading-[1.45] tracking-[-0.015em] text-[#0B2239] sm:text-[28px] lg:text-[32px]">
            True mathematical understanding begins not with memorizing formulas,
            but with questioning why they work,{" "}
            <mark className="rounded-[2px] bg-[#2060E8] px-1.5 py-0.5 text-white">
              reasoning from first principles
            </mark>{" "}
            and discovering the relationships that connect mathematical ideas.
          </p>
        </div>
      </div>
    </section>
  );
}