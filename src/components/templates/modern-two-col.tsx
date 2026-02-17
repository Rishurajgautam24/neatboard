import type { ResumeContent } from "@/types/resume";

interface TemplateProps {
  content: ResumeContent;
}

export function ModernTwoColTemplate({ content }: TemplateProps) {
  const { personal, sections } = content;

  return (
    <div className="font-sans text-gray-900">
      <div className="grid grid-cols-3 gap-6">
        {/* Sidebar */}
        <aside className="col-span-1 bg-gray-50 p-4 rounded">
          <div className="text-center mb-4">
            <h1 className="text-xl font-bold mb-2">{personal.name || "Your Name"}</h1>
            <p className="text-sm text-gray-600">{personal.email}</p>
            <p className="text-sm text-gray-600">{personal.phone}</p>
            <p className="text-sm text-gray-600">{personal.location}</p>
          </div>

          {personal.links.length > 0 && (
            <div className="mb-4">
              <h3 className="font-semibold text-sm mb-2 text-blue-700">Links</h3>
              {personal.links.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  className="block text-sm text-blue-600 hover:underline"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}

          {/* Skills section in sidebar */}
          {sections
            .filter((s) => s.visible && s.type === "skills")
            .map((section) => (
              <div key={section.id} className="mb-4">
                <h3 className="font-semibold text-sm mb-2 text-blue-700">
                  {section.title}
                </h3>
                {section.items.map((item) => (
                  item.type === "skills" && (
                    <div key={item.id} className="mb-2">
                      <p className="text-xs font-medium">{item.category}</p>
                      <p className="text-sm">{item.skills.join(", ")}</p>
                    </div>
                  )
                ))}
              </div>
            ))}
        </aside>

        {/* Main Content */}
        <main className="col-span-2">
          {personal.summary && (
            <div className="mb-6">
              <h2 className="text-lg font-bold text-blue-700 mb-2">About</h2>
              <p className="text-sm leading-relaxed">{personal.summary}</p>
            </div>
          )}

          {sections
            .filter((s) => s.visible && s.type !== "skills")
            .map((section) => (
              <div key={section.id} className="mb-6">
                <h2 className="text-lg font-bold text-blue-700 mb-3">
                  {section.title}
                </h2>
                <div className="space-y-3">
                  {section.items.map((item) => (
                    <div key={item.id}>
                      {item.type === "experience" && (
                        <div>
                          <div className="flex justify-between">
                            <h3 className="font-semibold text-sm">{item.role}</h3>
                            <span className="text-xs text-gray-500">
                              {item.startDate} – {item.endDate || "Present"}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600">{item.company}</p>
                          {item.bullets.length > 0 && (
                            <ul className="mt-1 space-y-0.5">
                              {item.bullets.map((bullet, i) => (
                                <li key={i} className="text-xs pl-3 relative">
                                  <span className="absolute left-0">–</span>
                                  {bullet}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}

                      {item.type === "education" && (
                        <div>
                          <div className="flex justify-between">
                            <h3 className="font-semibold text-sm">{item.degree}</h3>
                            <span className="text-xs text-gray-500">
                              {item.startDate} – {item.endDate || "Present"}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600">{item.institution}</p>
                          {item.gpa && (
                            <p className="text-xs text-gray-500">GPA: {item.gpa}</p>
                          )}
                        </div>
                      )}

                      {item.type === "projects" && (
                        <div className="mb-3">
                          <div className="flex justify-between">
                            <h3 className="font-semibold text-sm">{item.name}</h3>
                            {item.url && (
                              <a href={item.url} className="text-xs text-blue-600 hover:underline">
                                View
                              </a>
                            )}
                          </div>
                          {item.description && (
                            <p className="text-xs text-gray-600 mt-1">{item.description}</p>
                          )}
                          {item.techStack.length > 0 && (
                            <p className="text-xs text-gray-500 mt-1">
                              Tech: {item.techStack.join(", ")}
                            </p>
                          )}
                        </div>
                      )}

                      {item.type === "certifications" && (
                        <div className="mb-3">
                          <div className="flex justify-between">
                            <h3 className="font-semibold text-sm">{item.name}</h3>
                            <span className="text-xs text-gray-500">{item.date}</span>
                          </div>
                          <p className="text-xs text-gray-600">{item.issuer}</p>
                        </div>
                      )}

                      {item.type === "custom" && (
                        <div className="mb-3">
                          <h3 className="font-semibold text-sm">{item.title}</h3>
                          <p className="text-xs text-gray-600 mt-1">{item.content}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </main>
      </div>
    </div>
  );
}
