import { useEffect, useState } from 'react';
import facultyService from '../../services/facultyService';
import Select from './Select.jsx';

export default function CourseSelect({ value, onChange }) {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    facultyService.getCoursePerformance().then((res) => {
      const list = res.data.courses.map((c) => ({ value: c.course._id, label: c.course.title }));
      setCourses(list);
      if (!value && list.length > 0) onChange(list[0].value);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <Select value={value || ''} onChange={(e) => onChange(e.target.value)} options={courses} placeholder="Select a course" className="w-64" />;
}
