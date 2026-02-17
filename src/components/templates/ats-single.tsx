import type { ResumeContent } from "@/types/resume";

interface TemplateProps {
  content: ResumeContent;
}

export function AtsSingleTemplate({ content }: TemplateProps) {
  const { personal, sections } = content;

  return (
    <div className="font-sans text-gray-900 leading-normal">
      {/* Header */}
      <header className="text-center mb-3 pb-2">
        <h1 className="text-2xl font-bold mb-2">
          {personal.name || "Your Name"}
        </h1>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
          {personal.email && <span>{personal.email}</span>}
          {personal.phone && <span>{personal.phone}</span>}
          {personal.location && <span>{personal.location}</span>}
        </div>
        {personal.links.length > 0 && (
          <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-sm mt-1">
            {personal.links.map((link, index) => (
              <span key={link.id}>
                <a href={link.url} className="text-blue-700 hover:underline">
                  {link.label}
                </a>
                {index < personal.links.length - 1 && (
                  <span className="mx-1">•</span>
                )}
              </span>
            ))}
          </div>
        )}
        {personal.summary && (
          <p className="mt-2 mb-1 text-sm text-left leading-snug">
            {personal.summary}
          </p>
        )}
      </header>

      {/* Sections */}
      <div className="space-y-1">
        {sections
          .filter((s) => s.visible)
          .map((section) => (
            <section key={section.id}>
              <h2 className="text-lg font-bold border-b border-gray-400 mb-1 pb-0.5">
                {section.title}
              </h2>
              <div className="space-y-1">
                {section.items.map((item) => (
                  <div key={item.id}>
                    {item.type === "experience" && (
                      <div className="mb-1">
                        <div className="flex justify-between items-baseline">
                          <h3 className="font-semibold">{item.role}</h3>
                          <span className="text-sm text-gray-600 text-right">
                            {item.startDate} – {item.endDate || "Present"}
                          </span>
                        </div>
                        <p className="text-sm">
                          {item.company}
                          {item.location && `, ${item.location}`}
                        </p>
                        {item.bullets.length > 0 && (
                          <ul className="mt-1 space-y-0">
                            {item.bullets.map((bullet, i) => (
                              <li key={i} className="text-sm pl-3.5 relative">
                                <span className="absolute left-0">•</span>
                                {bullet}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}

                    {item.type === "education" && (
                      <div className="mb-1">
                        <div className="flex justify-between items-baseline">
                          <h3 className="font-semibold">{item.degree}</h3>
                          <span className="text-sm text-gray-600 text-right">
                            {item.startDate} – {item.endDate || "Present"}
                          </span>
                        </div>
                        <p className="text-sm">
                          {item.institution}
                          {item.location && `, ${item.location}`}
                          {item.gpa && ` • GPA: ${item.gpa}`}
                        </p>
                        {item.bullets.length > 0 && (
                          <ul className="mt-1 space-y-0">
                            {item.bullets.map((bullet, i) => (
                              <li key={i} className="text-sm pl-3.5 relative">
                                <span className="absolute left-0">•</span>
                                {bullet}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}

                    {item.type === "skills" && (
                      <div className="text-sm mb-1">
                        <span className="font-semibold">{item.category}: </span>
                        <span>{item.skills.join(", ")}</span>
                      </div>
                    )}

                    {item.type === "projects" && (
                      <div className="mb-1">
                        <div className="flex justify-between items-baseline">
                          <h3 className="font-semibold">{item.name}</h3>
                          {item.url && (
                            <a
                              href={item.url}
                              className="text-xs text-blue-700 hover:underline"
                            >
                              View Project
                            </a>
                          )}
                        </div>
                        {item.description && (
                          <p className="text-sm mt-0.5">{item.description}</p>
                        )}
                        {item.techStack.length > 0 && (
                          <p className="text-xs text-gray-600 mt-0.5">
                            Tech: {item.techStack.join(", ")}
                          </p>
                        )}
                        {item.bullets.length > 0 && (
                          <ul className="mt-1 space-y-0">
                            {item.bullets.map((bullet, i) => (
                              <li key={i} className="text-sm pl-3.5 relative">
                                <span className="absolute left-0">•</span>
                                {bullet}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}

                    {item.type === "certifications" && (
                      <div className="mb-1">
                        <div className="flex justify-between items-baseline">
                          <h3 className="font-semibold">{item.name}</h3>
                          <span className="text-sm text-gray-600">
                            {item.date}
                          </span>
                        </div>
                        <p className="text-sm">{item.issuer}</p>
                        {item.url && (
                          <a
                            href={item.url}
                            className="text-xs text-blue-700 hover:underline"
                          >
                            View Certificate
                          </a>
                        )}
                      </div>
                    )}

                    {item.type === "custom" && (
                      <div className="mb-1">
                        <h3 className="font-semibold">{item.title}</h3>
                        <p className="text-sm mt-0.5">{item.content}</p>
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
