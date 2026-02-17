import type { ResumeContent } from "@/types/resume";

interface TemplateProps {
  content: ResumeContent;
}

export function CompactProTemplate({ content }: TemplateProps) {
  const { personal, sections } = content;

  return (
    <div className="font-sans text-gray-900 text-sm leading-snug">
      {/* Header - Split Layout */}
      <header className="flex justify-between items-start mb-4 pb-3 border-b-2 border-gray-800">
        <div>
          <h1 className="text-xl font-bold">{personal.name || "Your Name"}</h1>
          <p className="text-gray-600 text-xs mt-1">{personal.summary}</p>
        </div>
        <div className="text-right text-xs">
          {personal.email && <div>{personal.email}</div>}
          {personal.phone && <div>{personal.phone}</div>}
          {personal.location && <div>{personal.location}</div>}
          {personal.links.map((link) => (
            <a key={link.id} href={link.url} className="text-blue-700 hover:underline block">
              {link.label}
            </a>
          ))}
        </div>
      </header>

      {/* Sections - Compact */}
      <div className="space-y-4">
        {sections
          .filter((s) => s.visible)
          .map((section) => (
            <section key={section.id}>
              <h2 className="text-sm font-bold uppercase tracking-wide border-b border-gray-300 mb-2 pb-0.5">
                {section.title}
              </h2>
              <div className="space-y-2">
                {section.items.map((item) => (
                  <div key={item.id}>
                    {item.type === "experience" && (
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-3 text-xs text-gray-600 text-right">
                          {item.startDate} – {item.endDate || "Present"}
                        </div>
                        <div className="col-span-9">
                          <div className="font-semibold">{item.role}</div>
                          <div className="text-gray-700">{item.company}{item.location && `, ${item.location}`}</div>
                          {item.bullets.length > 0 && (
                            <ul className="mt-1 space-y-0.5">
                              {item.bullets.map((bullet, i) => (
                                <li key={i} className="text-xs pl-3 relative">
                                  <span className="absolute left-0">•</span>
                                  {bullet}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    )}

                    {item.type === "education" && (
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-3 text-xs text-gray-600 text-right">
                          {item.startDate} – {item.endDate || "Present"}
                        </div>
                        <div className="col-span-9">
                          <div className="font-semibold">{item.degree}</div>
                          <div className="text-gray-700">{item.institution}{item.location && `, ${item.location}`}</div>
                          {item.gpa && (
                            <div className="text-xs text-gray-500">GPA: {item.gpa}</div>
                          )}
                        </div>
                      </div>
                    )}

                    {item.type === "skills" && (
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-3 text-xs font-semibold text-right">
                          {item.category}
                        </div>
                        <div className="col-span-9 text-xs">
                          {item.skills.join(", ")}
                        </div>
                      </div>
                    )}

                    {item.type === "projects" && (
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-3 text-xs text-gray-600 text-right">
                          {item.name}
                        </div>
                        <div className="col-span-9 text-xs">
                          {item.description}
                          {item.techStack.length > 0 && (
                            <span className="text-gray-500"> | {item.techStack.join(", ")}</span>
                          )}
                        </div>
                      </div>
                    )}

                    {item.type === "certifications" && (
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-3 text-xs text-gray-600 text-right">
                          {item.date}
                        </div>
                        <div className="col-span-9 text-xs">
                          {item.name} - {item.issuer}
                        </div>
                      </div>
                    )}

                    {item.type === "custom" && (
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-3 text-xs font-semibold text-right">
                          {item.title}
                        </div>
                        <div className="col-span-9 text-xs">
                          {item.content}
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
