import mathImage from '../assets/Maths.png';
import scienceImage from '../assets/science.png';
import historyImage from '../assets/history.png';
import geographyImage from '../assets/geography.png';
import englishImage from '../assets/english.png';
import commerceImage from '../assets/commerce.png';
import civicImage from '../assets/civic.png';
import englishlitImage from '../assets/englishlit.png';
import ictImage from '../assets/ict.png';
import healthImage from '../assets/health.png';
import homescienceImage from '../assets/homescience.png';
import artImage from '../assets/art.png';
import musicImage from '../assets/music.png';
import sinhalaImage from '../assets/sinhala.png';
import tamilImage from '../assets/tamil.png';

/** Single source of truth for subjects. `id` is the value stored on items in the database. */
export const SUBJECTS = [
  { id: 'Math', description: 'Algebra, geometry, statistics and problem solving.', name: 'Math', image: mathImage },
  { id: 'Science', description: 'Physics, chemistry and biology fundamentals.', name: 'Science', image: scienceImage },
  { id: 'English', description: 'Reading, writing and language skills.', name: 'English', image: englishImage },
  { id: 'Sinhala', description: 'Language, grammar and literature.', name: 'Sinhala', image: sinhalaImage },
  { id: 'History', description: 'Sri Lankan and world history.', name: 'History', image: historyImage },
  { id: 'Geography', description: 'Landscapes, climate and human geography.', name: 'Geography', image: geographyImage },
  { id: 'Commerce', description: 'Business, accounting and economics basics.', name: 'Commerce', image: commerceImage },
  { id: 'Citizenship', description: 'Civic rights, responsibilities and governance.', name: 'Citizenship Education', image: civicImage },
  { id: 'English Literature', description: 'Poetry, prose and drama analysis.', name: 'English Literature', image: englishlitImage },
  { id: 'ICT', description: 'Computing, networks and digital skills.', name: 'ICT', image: ictImage },
  { id: 'Health and Physical Education', description: 'Health, fitness and wellbeing.', name: 'Health and Physical Education', image: healthImage },
  { id: 'Home Economics', description: 'Nutrition, home and family management.', name: 'Home Economics', image: homescienceImage },
  { id: 'Tamil', description: 'Language, grammar and literature.', name: 'Tamil', image: tamilImage },
  { id: 'Art', description: 'Drawing, painting and art history.', name: 'Art', image: artImage },
  { id: 'Music', description: 'Theory, instruments and appreciation.', name: 'Music', image: musicImage },
];

const FIRST_YEAR = 2000;
/** Exam years, newest first: 2000 up to the current year. */
export const YEARS = Array.from(
  { length: new Date().getFullYear() - FIRST_YEAR + 1 },
  (_, i) => String(new Date().getFullYear() - i),
);

export const ITEM_TYPES = [
  { value: 'pdf', label: 'Past Paper', color: 'brand' },
  { value: 'markingScheme', label: 'Marking Scheme', color: 'teal' },
  { value: 'mcq', label: 'MCQ Exam', color: 'violet' },
  { value: 'essay', label: 'Structured Essay', color: 'orange' },
];

export const itemType = (value) => ITEM_TYPES.find((t) => t.value === value) ?? { value, label: value, color: 'gray' };
export const subjectById = (id) => SUBJECTS.find((s) => s.id === id);
