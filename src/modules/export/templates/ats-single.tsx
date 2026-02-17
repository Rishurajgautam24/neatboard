import React from "react";
import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer";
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
    padding: "20mm",
    fontFamily: "Times-Roman",
    fontSize: 11,
  },
  header: {
    textAlign: "center",
    borderBottomWidth: 2,
    borderBottomColor: "#000",
    borderBottomStyle: "solid",
    paddingBottom: 15,
    marginBottom: 20,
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
  },
  summary: {
    fontSize: 10,
    marginTop: 10,
    textAlign: "left",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    borderBottomWidth: 1,
    borderBottomColor: "#666",
    paddingBottom: 3,
    marginBottom: 10,
    marginTop: 15,
  },
  item: {
    marginBottom: 10,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  role: {
    fontWeight: "bold",
    fontSize: 11,
  },
  date: {
    fontSize: 10,
    color: "#666",
  },
  company: {
    fontSize: 11,
    marginBottom: 3,
  },
  bullet: {
    flexDirection: "row",
    fontSize: 10,
    marginBottom: 2,
    paddingLeft: 10,
  },
  bulletDot: {
    width: 8,
  },
  skillsCategory: {
    fontWeight: "bold",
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
    <View style={{ marginBottom: 5 }}>
      <Text>
        <Text style={styles.skillsCategory}>{item.category}: </Text>
        <Text>{item.skills.join(", ")}</Text>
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
          <Text style={{ fontSize: 9, color: "#2563eb" }}>View Project</Text>
        )}
      </View>
      {item.description && (
        <Text style={{ fontSize: 10, marginBottom: 3 }}>
          {item.description}
        </Text>
      )}
      {item.techStack.length > 0 && (
        <Text style={{ fontSize: 9, color: "#666", marginBottom: 3 }}>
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
        <Text style={{ fontSize: 9, color: "#2563eb" }}>View Certificate</Text>
      )}
    </View>
  );
}

function CustomItemComponent({ item }: { item: CustomItem }) {
  return (
    <View style={styles.item}>
      <Text style={styles.role}>{item.title}</Text>
      <Text style={{ fontSize: 10, marginTop: 3 }}>{item.content}</Text>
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
            <Text style={styles.links}>
              {personal.links.map((link) => link.label).join(" • ")}
            </Text>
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
