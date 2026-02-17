import type { ResumeContent } from "@/types/resume";

interface TemplateProps {
  content: ResumeContent;
}

export function CompactProTemplate({ content }: TemplateProps) {
  const { personal, sections } = content;

  return (
    <div className="font-sans text-gray-900 text-xs leading-snug">
      {/* Header - Split Layout */}
      <header className="flex justify-between items-start mb-1 pb-1">
        <div className="flex-1 pr-4">
          <h1 className="text-lg font-bold mb-1">
            {personal.name || "Your Name"}
          </h1>
          {personal.summary && (
            <p className="text-gray-600 text-xs mt-2 leading-snug">
              {personal.summary}
            </p>
          )}
        </div>
        <div className="text-right text-xs ml-4 mt-1">
          {personal.email && <div>{personal.email}</div>}
          {personal.phone && <div>{personal.phone}</div>}
          {personal.location && <div>{personal.location}</div>}
          {personal.links.map((link) => (
            <a
              key={link.id}
              href={link.url}
              className="text-blue-700 hover:underline block"
            >
              {link.label}
            </a>
          ))}
        </div>
      </header>

      {/* Sections - Compact */}
      <div className="space-y-2">
        {sections
          .filter((s) => s.visible)
          .map((section) => (
            <section key={section.id}>
              <h2 className="text-xs font-bold uppercase tracking-wide border-b border-gray-300 mb-1 pb-0.5">
                {section.title}
              </h2>
              <div className="space-y-1">
                {section.items.map((item) => (
                  <div key={item.id} className="mb-1">
                    {item.type === "experience" && (
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-3 text-xs text-gray-600 text-right">
                          {(item as any).startDate} –{" "}
                          {(item as any).endDate || "Present"}
                        </div>
                        <div className="col-span-9">
                          <div className="font-semibold text-xs">
                            {(item as any).role}
                          </div>
                          <div className="text-gray-700 text-xs">
                            {(item as any).company}
                            {(item as any).location &&
                              `, ${(item as any).location}`}
                          </div>
                          {(item as any).bullets.length > 0 && (
                            <ul className="mt-0.5 space-y-0">
                              {(item as any).bullets.map(
                                (bullet: string, i: number) => (
                                  <li key={i} className="text-xs pl-3 relative">
                                    <span className="absolute left-0">•</span>
                                    {bullet}
                                  </li>
                                ),
                              )}
                            </ul>
                          )}
                        </div>
                      </div>
                    )}

                    {item.type === "education" && (
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-3 text-xs text-gray-600 text-right">
                          {(item as any).startDate} –{" "}
                          {(item as any).endDate || "Present"}
                        </div>
                        <div className="col-span-9">
                          <div className="font-semibold text-xs">
                            {(item as any).degree}
                          </div>
                          <div className="text-gray-700 text-xs">
                            {(item as any).institution}
                            {(item as any).location &&
                              `, ${(item as any).location}`}
                          </div>
                          {(item as any).gpa && (
                            <div className="text-xs text-gray-500">
                              GPA: {(item as any).gpa}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {item.type === "skills" && (
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-3 text-xs font-semibold text-right">
                          {(item as any).category}
                        </div>
                        <div className="col-span-9 text-xs">
                          {(item as any).skills.join(", ")}
                        </div>
                      </div>
                    )}

                    {item.type === "projects" && (
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-3 text-xs text-gray-600 text-right">
                          {(item as any).name}
                        </div>
                        <div className="col-span-9 text-xs">
                          {(item as any).description}
                          {(item as any).techStack.length > 0 && (
                            <span className="text-gray-500">
                              {" "}
                              | {(item as any).techStack.join(", ")}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {item.type === "certifications" && (
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-3 text-xs text-gray-600 text-right">
                          {(item as any).date}
                        </div>
                        <div className="col-span-9 text-xs">
                          <span className="font-semibold">
                            {(item as any).name}
                          </span>{" "}
                          - {(item as any).issuer}
                        </div>
                      </div>
                    )}

                    {item.type === "custom" && (
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-3 text-xs font-semibold text-right">
                          {(item as any).title}
                        </div>
                        <div className="col-span-9 text-xs">
                          {(item as any).content}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
      </div>
    </div>
  );
}
