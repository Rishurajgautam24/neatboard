import type { ResumeContent } from "@/types/resume";

interface TemplateProps {
  content: ResumeContent;
}

export function ModernTwoColTemplate({ content }: TemplateProps) {
  const { personal, sections } = content;

  const sidebarSections = sections.filter(
    (s) => s.visible && s.type === "skills",
  );
  const mainSections = sections.filter((s) => s.visible && s.type !== "skills");

  return (
    <div className="font-sans text-gray-900">
      <div className="grid grid-cols-3 gap-4">
        {/* Sidebar */}
        <aside className="col-span-1 bg-gray-50 p-3">
          <div className="text-center mb-3">
            <h1 className="text-lg font-bold mb-1 text-blue-700">
              {personal.name || "Your Name"}
            </h1>
            <p className="text-xs text-gray-600">{personal.email}</p>
            <p className="text-xs text-gray-600">{personal.phone}</p>
            <p className="text-xs text-gray-600">{personal.location}</p>
          </div>

          {personal.links.length > 0 && (
            <div className="mb-3">
              <h3 className="font-semibold text-xs mb-1 text-blue-700">
                Links
              </h3>
              {personal.links.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  className="block text-xs text-blue-600 hover:underline"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}

          {/* Skills section in sidebar */}
          {sidebarSections.map((section) => (
            <div key={section.id} className="mb-3">
              <h3 className="font-semibold text-xs mb-1 text-blue-700">
                {section.title}
              </h3>
              {section.items.map((item) =>
                item.type === "skills" ? (
                  <div key={item.id} className="mb-2">
                    <p className="text-xs font-medium">
                      {(item as any).category}
                    </p>
                    <p className="text-xs">{(item as any).skills.join(", ")}</p>
                  </div>
                ) : null,
              )}
            </div>
          ))}
        </aside>

        {/* Main Content */}
        <main className="col-span-2 py-1">
          {personal.summary && (
            <div className="mb-3">
              <h2 className="text-base font-bold text-blue-700 mb-1">About</h2>
              <p className="text-xs leading-snug">{personal.summary}</p>
            </div>
          )}

          {mainSections.map((section) => (
            <div key={section.id} className="mb-3">
              <h2 className="text-base font-bold text-blue-700 mb-1">
                {section.title}
              </h2>
              <div className="space-y-2">
                {section.items.map((item) => (
                  <div key={item.id}>
                    {item.type === "experience" && (
                      <div className="mb-1">
                        <div className="flex justify-between">
                          <h3 className="font-semibold text-xs">
                            {(item as any).role}
                          </h3>
                          <span className="text-xs text-gray-500">
                            {(item as any).startDate} –{" "}
                            {(item as any).endDate || "Present"}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600">
                          {(item as any).company}
                        </p>
                        {(item as any).bullets.length > 0 && (
                          <ul className="mt-1 space-y-0">
                            {(item as any).bullets.map(
                              (bullet: string, i: number) => (
                                <li key={i} className="text-xs pl-3 relative">
                                  <span className="absolute left-0">–</span>
                                  {bullet}
                                </li>
                              ),
                            )}
                          </ul>
                        )}
                      </div>
                    )}

                    {item.type === "education" && (
                      <div className="mb-1">
                        <div className="flex justify-between">
                          <h3 className="font-semibold text-xs">
                            {(item as any).degree}
                          </h3>
                          <span className="text-xs text-gray-500">
                            {(item as any).startDate} –{" "}
                            {(item as any).endDate || "Present"}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600">
                          {(item as any).institution}
                        </p>
                        {(item as any).gpa && (
                          <p className="text-xs text-gray-500">
                            GPA: {(item as any).gpa}
                          </p>
                        )}
                      </div>
                    )}

                    {item.type === "projects" && (
                      <div className="mb-1">
                        <div className="flex justify-between">
                          <h3 className="font-semibold text-xs">
                            {(item as any).name}
                          </h3>
                          {(item as any).url && (
                            <a
                              href={(item as any).url}
                              className="text-xs text-blue-600 hover:underline"
                            >
                              View
                            </a>
                          )}
                        </div>
                        {(item as any).description && (
                          <p className="text-xs text-gray-600 mt-0.5">
                            {(item as any).description}
                          </p>
                        )}
                        {(item as any).techStack.length > 0 && (
                          <p className="text-xs text-gray-500 mt-0.5">
                            Tech: {(item as any).techStack.join(", ")}
                          </p>
                        )}
                      </div>
                    )}

                    {item.type === "certifications" && (
                      <div className="mb-1">
                        <div className="flex justify-between">
                          <h3 className="font-semibold text-xs">
                            {(item as any).name}
                          </h3>
                          <span className="text-xs text-gray-500">
                            {(item as any).date}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600">
                          {(item as any).issuer}
                        </p>
                        {(item as any).url && (
                          <a
                            href={(item as any).url}
                            className="text-xs text-blue-600 hover:underline"
                          >
                            View Certificate
                          </a>
                        )}
                      </div>
                    )}

                    {item.type === "custom" && (
                      <div className="mb-1">
                        <h3 className="font-semibold text-xs">
                          {(item as any).title}
                        </h3>
                        <p className="text-xs text-gray-600 mt-0.5">
                          {(item as any).content}
                        </p>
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
