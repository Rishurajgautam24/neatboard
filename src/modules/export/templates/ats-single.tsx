import React from "react";
import {
  Document,
  Page,
  View,
  Text,
  StyleSheet,
  Link,
} from "@react-pdf/renderer";
import type {
  ResumeContent,
  SectionItem,
  ExperienceItem,
  EducationItem,
  SkillsItem,
  ProjectsItem,
  CertificationsItem,
  CustomItem,
} from "@/types/resume";

const styles = StyleSheet.create({
  page: {
    paddingTop: "12mm",
    paddingBottom: "12mm",
    paddingLeft: "12mm",
    paddingRight: "12mm",
    fontFamily: "Times-Roman",
    fontSize: 11,
  },
  header: {
    textAlign: "center",
    paddingBottom: 6,
    marginBottom: 2,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  contact: {
    fontSize: 11,
    marginBottom: 3,
  },
  links: {
    fontSize: 11,
    marginTop: 3,
    color: "#2563eb",
  },
  link: {
    color: "#2563eb",
    textDecoration: "none",
  },
  summary: {
    fontSize: 10,
    marginTop: 6,
    marginBottom: 2,
    textAlign: "left",
    lineHeight: 1.3,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    borderBottomWidth: 1,
    borderBottomColor: "#666666",
    borderBottomStyle: "solid",
    paddingBottom: 2,
    marginBottom: 4,
    marginTop: 4,
  },
  item: {
    marginBottom: 5,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  role: {
    fontWeight: "bold",
    fontSize: 11,
    flex: 1,
  },
  date: {
    fontSize: 10,
    color: "#666666",
    textAlign: "right",
  },
  company: {
    fontSize: 11,
    marginBottom: 3,
  },
  bullet: {
    flexDirection: "row",
    fontSize: 10,
    marginBottom: 1,
    paddingLeft: 15,
  },
  bulletDot: {
    width: 12,
    fontSize: 10,
  },
  skillsCategory: {
    fontWeight: "bold",
    fontSize: 10,
  },
  skillsText: {
    fontSize: 10,
  },
});

function ExperienceItemComponent({ item }: { item: ExperienceItem }) {
  return (
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <Text style={styles.role}>{item.role}</Text>
        <Text style={styles.date}>
          {item.startDate} – {item.endDate || "Present"}
        </Text>
      </View>
      <Text style={styles.company}>
        {item.company}
        {item.location ? `, ${item.location}` : ""}
      </Text>
      {item.bullets.map((bullet, i) => (
        <View key={i} style={styles.bullet}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={{ flex: 1 }}>{bullet}</Text>
        </View>
      ))}
    </View>
  );
}

function EducationItemComponent({ item }: { item: EducationItem }) {
  return (
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <Text style={styles.role}>{item.degree}</Text>
        <Text style={styles.date}>
          {item.startDate} – {item.endDate || "Present"}
        </Text>
      </View>
      <Text style={styles.company}>
        {item.institution}
        {item.location ? `, ${item.location}` : ""}
        {item.gpa ? ` • GPA: ${item.gpa}` : ""}
      </Text>
      {item.bullets.map((bullet, i) => (
        <View key={i} style={styles.bullet}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={{ flex: 1 }}>{bullet}</Text>
        </View>
      ))}
    </View>
  );
}

function SkillsItemComponent({ item }: { item: SkillsItem }) {
  return (
    <View style={{ marginBottom: 8 }}>
      <Text>
        <Text style={styles.skillsCategory}>{item.category}: </Text>
        <Text style={styles.skillsText}>{item.skills.join(", ")}</Text>
      </Text>
    </View>
  );
}

function ProjectsItemComponent({ item }: { item: ProjectsItem }) {
  return (
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <Text style={styles.role}>{item.name}</Text>
        {item.url && (
          <Link src={item.url} style={{ fontSize: 9, color: "#2563eb" }}>
            View Project
          </Link>
        )}
      </View>
      {item.description && (
        <Text style={{ fontSize: 10, marginBottom: 3, lineHeight: 1.3 }}>
          {item.description}
        </Text>
      )}
      {item.techStack.length > 0 && (
        <Text style={{ fontSize: 9, color: "#666666", marginBottom: 3 }}>
          Tech: {item.techStack.join(", ")}
        </Text>
      )}
      {item.bullets.map((bullet, i) => (
        <View key={i} style={styles.bullet}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={{ flex: 1 }}>{bullet}</Text>
        </View>
      ))}
    </View>
  );
}

function CertificationsItemComponent({ item }: { item: CertificationsItem }) {
  return (
    <View style={styles.item}>
      <View style={styles.itemHeader}>
        <Text style={styles.role}>{item.name}</Text>
        <Text style={styles.date}>{item.date}</Text>
      </View>
      <Text style={styles.company}>{item.issuer}</Text>
      {item.url && (
        <Link
          src={item.url}
          style={{ fontSize: 9, color: "#2563eb", marginTop: 2 }}
        >
          View Certificate
        </Link>
      )}
    </View>
  );
}

function CustomItemComponent({ item }: { item: CustomItem }) {
  return (
    <View style={styles.item}>
      <Text style={styles.role}>{item.title}</Text>
      <Text style={{ fontSize: 10, marginTop: 3, lineHeight: 1.4 }}>
        {item.content}
      </Text>
    </View>
  );
}

function SectionItemComponent({ item }: { item: SectionItem }) {
  switch (item.type) {
    case "experience":
      return <ExperienceItemComponent item={item as ExperienceItem} />;
    case "education":
      return <EducationItemComponent item={item as EducationItem} />;
    case "skills":
      return <SkillsItemComponent item={item as SkillsItem} />;
    case "projects":
      return <ProjectsItemComponent item={item as ProjectsItem} />;
    case "certifications":
      return <CertificationsItemComponent item={item as CertificationsItem} />;
    case "custom":
      return <CustomItemComponent item={item as CustomItem} />;
    default:
      return null;
  }
}

export function ATSSingleTemplate({ content }: { content: ResumeContent }) {
  const { personal, sections } = content;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.name}>{personal.name || "Your Name"}</Text>
          <Text style={styles.contact}>
            {[personal.email, personal.phone, personal.location]
              .filter(Boolean)
              .join(" • ")}
          </Text>
          {personal.links.length > 0 && (
            <View
              style={{
                marginTop: 5,
                flexDirection: "row",
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              {personal.links.map((link, index) => (
                <View key={link.id} style={{ flexDirection: "row" }}>
                  <Link src={link.url} style={styles.link}>
                    {link.label}
                  </Link>
                  {index < personal.links.length - 1 && (
                    <Text style={{ marginHorizontal: 5 }}>•</Text>
                  )}
                </View>
              ))}
            </View>
          )}
          {personal.summary && (
            <Text style={styles.summary}>{personal.summary}</Text>
          )}
        </View>

        {/* Sections */}
        {sections
          .filter((s) => s.visible)
          .map((section) => (
            <View key={section.id}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              {section.items.map((item) => (
                <SectionItemComponent key={item.id} item={item} />
              ))}
            </View>
          ))}
      </Page>
    </Document>
  );
}
