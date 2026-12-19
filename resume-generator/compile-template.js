import fs from 'fs';
import pug from 'pug';

// TODO: remove ats-cv on prototype
// TODO: skills to be associated to experience and then a total combined list of skills
// TODO: tools section
// https://resumeworded.com/assets/images/resume-guides/software-product-manager.png
const resume_data_json = fs.readFileSync('./src/public/data.json', 'utf-8');

/** @typedef {object} json
 * @property {string} $schema
 * @property {string} first_names
 * @property {string} last_name
 * @property {string} latest_role
 * @property {string} location
 * @property {string} summary
 * @property {object} contact
 * @property {string} contact.email
 * @property {string} contact.phone
 * @property {object[]} work_experience
 * @property {object} work_experience.organization
 * @property {string} work_experience.organization.name
 * @property {string} work_experience.organization.url
 * @property {string} work_experience.organization.logo
 * @property {string} work_experience.organization.trading_name
 * @property {string} work_experience.position
 * @property {object} work_experience.location
 * @property {string} work_experience.location.city
 * @property {string} work_experience.location.country
 * @property {string} work_experience.location.address
 * @property {object} work_experience.period
 * @property {string} work_experience.period.start
 * @property {string} work_experience.period.end
 * @property {string[]} work_experience.responsibilities
 * @property {string[]} work_experience.technologies
 * @property {object} work_experience.referee
 * @property {string} work_experience.referee.name
 * @property {string} work_experience.referee.position
 * @property {string} work_experience.referee.contact_email
 * @property {string} work_experience.referee.contact_phone
 * @property {string} work_experience.referee.email
 * @property {object[]} education
 * @property {string} education.degree_level
 * @property {string} education.discipline
 * @property {string} education.majors
 * @property {string} education.institution_name
 * @property {object} education.location
 * @property {string} education.location.province
 * @property {string} education.location.country
 * @property {object} education.period
 * @property {string} education.period.start
 * @property {string} education.period.end
 * @property {string[]} extra_skills_and_technologies
 * @property {string[]|undefined} skills_from_work_experience_and_extra_skills
 * @property {object} social
 * @property {string} social.linkedin
 * @property {string} social.github
 */
const raw_data = JSON.parse(resume_data_json);

/**
 * Ensure that the period start and end dates are formatted MMMM YYYY - MMMM YYYY
 * @type {BigInt64Array<ArrayBuffer>}
 */
raw_data.work_experience = raw_data.work_experience.map(experience => {
    const formatted_start = new Date(experience.period.start).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    const formatted_end = new Date(experience.period.end).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });

    try{
        experience.period.start = Number.isNaN(new Date(experience.period.start).getTime()) ? experience.period.start : formatted_start;
    } catch(error){
        console.warn(`Error formatting end date for experience: ${experience.organization.name} | ${experience.position}. Using original value: ${experience.period.start}`);
    }

    try {
        experience.period.end = Number.isNaN(new Date(experience.period.end).getTime()) ? experience.period.end : formatted_end;
    } catch(error) {
        console.warn(`Error formatting end date for experience: ${experience.organization.name} | ${experience.position}. Using original value: ${experience.period.end}`);
    }
    return experience
});

const all_skills_from_work_experience = [].concat(...raw_data.work_experience.map(i => i.technologies)).sort();

const skills_from_work_experience_and_extra_skills = Array.from(new Set([ ...all_skills_from_work_experience, ...raw_data.extra_skills_and_technologies ].sort()))

const data = {
    latest_role: raw_data.work_experience.length > 0 ? raw_data.work_experience[0].job_title : (raw_data.latest_role || 'Unknown Latest Role'),
    // Determine the location from your latest work experience, however if you have specified a location
    location: raw_data.work_experience.length > 0 ? raw_data.work_experience[0].location : (raw_data.location || 'Unknown Location'),
    ...raw_data,
    skills_from_work_experience_and_extra_skills
}

const html = pug.renderFile('./resume-generator/template.pug', data);

const output_file = './src/public/resume/index.html';
fs.writeFileSync(output_file, html);
console.log(`Created ${output_file}`)
