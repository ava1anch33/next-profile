"use client";
import { useTransition, useState } from "react";
import Image from "next/image";
import TabButton from "./TabButton";

const TAB_DATA = [
  {
    title: "Skills",
    id: "skills",
    content: (
      <ul className="list-disc pl-2">
        <li>Typescript</li>
        <li>Next.js</li>
        <li>TailwindCSS</li>
        <li>React</li>
        <li>Vue</li>
        <li>MySQL</li>
        <li>PHP</li>
        <li>Git</li>
      </ul>
    ),
  },
  {
    title: "Education",
    id: "education",
    content: (
      <ul className="list-disc pl-2">
        <li>B.E. Computer Science GuangZhou University, China</li>
        <li>MSc. Data Analyst & Artificial Intelligence, Hong Kong Baptist University </li>
      </ul>
    ),
  }
];

const AboutSection = () => {
  const [tab, setTab] = useState("skills");
  const [isPending, startTransition] = useTransition();

  const handleTabChange = (id: string) => {
    startTransition(() => {
      setTab(id);
    });
  };

  return (
    <section className="text-white" id="about">
      <div className="md:grid md:grid-cols-2 gap-8 items-center px-4 xl:gap-16 sm:py-16 xl:px-16">
        <Image src="/images/about-image.png" width={500} height={500} alt="" />
        <div className="mt-4 md:mt-0 text-left flex flex-col h-full">
          <h2 className="text-4xl font-bold text-white mb-4">About Me</h2>
          <p className="text-base lg:text-lg">
            I am a full stack software developer with a passion for creating
            interactive and responsive web applications. I have experience
            working with Typescript, Nextjs, TailwindCSS, Vue, pinia, MySQL,
            HTML, CSS, and Git. I am a quick learner and I am always
            looking to expand my knowledge and skill set. I am a team player and
            I am excited to work with others to create amazing applications.
          </p>
          <div className="flex flex-row justify-start mt-8">
            { TAB_DATA.map(item => {
                return (
                  <TabButton
                    key={item.id}
                    selectTab={() => handleTabChange(item.id)}
                    active={tab === item.id}
                  >
                    {" "}
                    {item.title}{" "}
                  </TabButton>
                )
            })}
          </div>
          <div className="mt-8">
            {TAB_DATA.find((t) => t.id === tab)?.content}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
