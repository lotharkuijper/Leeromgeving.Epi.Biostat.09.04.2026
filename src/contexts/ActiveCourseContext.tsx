import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useCourseAccess } from "./CourseAccessContext";

type ActiveCourseContextType = {
  activeCourse: any | null;
  chooseCourse: (course: any) => void;
  loadingCourses: boolean;
};

const ActiveCourseContext = createContext<ActiveCourseContextType>({
  activeCourse: null,
  chooseCourse: () => {},
  loadingCourses: true,
});

export function ActiveCourseProvider({ children }: { children: ReactNode }) {
  const { courses, loadingCourses } = useCourseAccess();
  const [activeCourse, setActiveCourse] = useState<any | null>(null);

  // Restore from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("activeCourse");
    if (stored) {
      setActiveCourse(JSON.parse(stored));
    }
  }, []);

  // Auto-select if only one course
  useEffect(() => {
    if (loadingCourses) return;

    if (!activeCourse && courses.length === 1) {
      setActiveCourse(courses[0]);
      localStorage.setItem("activeCourse", JSON.stringify(courses[0]));
    }
  }, [courses, loadingCourses, activeCourse]);

  const chooseCourse = (course: any) => {
    setActiveCourse(course);
    localStorage.setItem("activeCourse", JSON.stringify(course));
  };

  return (
    <ActiveCourseContext.Provider value={{ activeCourse, chooseCourse, loadingCourses }}>
      {children}
    </ActiveCourseContext.Provider>
  );
}

export function useActiveCourse() {
  const context = useContext(ActiveCourseContext);
  if (!context) {
    throw new Error("useActiveCourse must be used within an ActiveCourseProvider");
  }
  return context;
}
