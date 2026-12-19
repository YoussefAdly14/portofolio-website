import projects from './projects.json';

const MONTH_INDEX = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
  spring: 4,
  summer: 7,
  fall: 10,
  winter: 11,
};

function getProjectDateValue(date = '') {
  const latest = [...date.matchAll(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|Spring|Summer|Fall|Winter)?\s*(\d{4})/gi)].at(-1);
  if (!latest) return 0;

  const month = latest[1] ? MONTH_INDEX[latest[1].toLowerCase()] : 11;
  return Number(latest[2]) * 12 + month;
}

export const orderedProjects = [...projects].sort((a, b) => {
  const aOngoing = /\bpresent\s*$/i.test(a.date);
  const bOngoing = /\bpresent\s*$/i.test(b.date);
  return Number(bOngoing) - Number(aOngoing) || getProjectDateValue(b.date) - getProjectDateValue(a.date);
});
