"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import type { Person } from "@/models/types";
import { assignDepartmentHead, departmentTree, departments, isHead, parentOf } from "@/models/organization";
import DepartmentTree from "./DepartmentTree";
import DepartmentDetail from "./DepartmentDetail";
import ProfileCard from "@/components/ui/ProfileCard";

type Props = { person: Person; people: Person[]; setPeople: Dispatch<SetStateAction<Person[]>>; notify: (text: string) => void; onSwitch: () => void };

export default function AdminView({ person, people, setPeople, notify, onSwitch }: Props) {
  const [department, setDepartment] = useState("Operations");
  const [detail, setDetail] = useState(false);
  const tree = departmentTree();
  const members = people.filter((p) => p.department === department && p.role !== "Administrator");
  const head = members.find(isHead);
  const parent = departments.find((d) => d.name === department)?.parent ?? parentOf(department);

  function assign(id: string) {
    setPeople((previous) => assignDepartmentHead(previous, department, id));
    notify(`${people.find((p) => p.id === id)?.name} is now head of ${department}.`);
  }

  return (
    <>
      <aside className={`${detail ? "hidden md:flex" : "flex"} min-w-0 flex-1 flex-col border-r border-line md:w-[340px] md:flex-none lg:w-[372px]`}>
        <div className="px-5 pt-5"><h1 className="text-[28px] font-bold tracking-[-.045em]">Organisation</h1></div>
        <DepartmentTree
          tree={tree}
          people={people}
          selected={department}
          onSelect={(name) => { setDepartment(name); setDetail(true); }}
        />
        <ProfileCard person={person} onSwitch={onSwitch} />
      </aside>
      <DepartmentDetail
        department={department}
        parent={parent}
        members={members}
        head={head}
        visible={detail}
        onBack={() => setDetail(false)}
        onAssign={assign}
      />
    </>
  );
}
