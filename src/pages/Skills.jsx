import React from 'react'
import { useState } from "react";
import Skillcard from '../components/skillcard';
import './Skills.css'
import { skills } from "../data/skills"
import { Link } from "react-router-dom";

const Skills = () => {
  const [addSkills, setAddSkills] = useState(skills);
  const handleAddSkill = () => { //add new empty skill to the array
    setAddSkills([...addSkills, { name: "" }]);
  };
  const handleSkillChange = (index, value) => {
    // update the name of the skill at the given index  
    const updated = [...addSkills]; //copy skills array
    updated[index] = { ...updated[index], name: value };//change the selected skill name
    setAddSkills(updated);// save to state 
  };
  const handleSubmit=(e) =>{
    // handle form submission
    e.preventDefault(); // prevent the page from reloading
    console.log("submitted skills", addSkills)
  }
  
  return (
    <main className='skills-page'>
      
      <section className='skills-content'>
        <section className="skills-header">
          <h1>Skills</h1>
          <p>
            Track your current abilities and identify where to improve.
          </p>
        </section>
      </section>
        <div className="skills-search">
          <input
            type="text"
            placeholder="Search skills..."
          />
        </div>
         <form onSubmit={handleSubmit}>
           <h3>Add Your Skills</h3>
        {addSkills.map((skill, index) => ( // create an input for each skill in the array
          <div key={index}>
            <input
              type="text"
              placeholder="Enter a skill"
              value={skill.name}
              onChange={(e) => handleSkillChange(index, e.target.value)}
            />
          </div>
        ))}
         <div className="add-skill-container">

          <button type="button" onClick={handleAddSkill} className="add-skill-btn">
            <span className="plus-icon">+</span>
            Add Skills
          </button>
        </div>
        </form>
       
        <div className="skill-filters">
          <button className="filter active">All</button>
          <button className="filter">Programming</button>
          <button className="filter">Frameworks</button>
          <button className="filter">Tools</button>
          <button className="filter">Engineering</button>
        </div>
       
        <section className="skill-grid">
          <article className="skill-card">
            <div className="skill-card-header">
              <div>
                <h2>JavaScript</h2>
                <span>Programming</span>
              </div>

              <strong>85%</strong>
            </div>

            <p>Advanced</p>

            <div className="skill-progress">
              <div
                className="skill-progress-fill"
                style={{ width: "85%" }}
              ></div>
            </div>

            <Link to="/skillDetails">
              View details →
            </Link>
          </article>
          <article className="skill-card">
            <div className="skill-card-header">
              <div>
                <h2>React</h2>
                <span>Framework</span>
              </div>

              <strong>70%</strong>
            </div>

            <p>Intermediate</p>

            <div className="skill-progress">
              <div
                className="skill-progress-fill"
                style={{ width: "70%" }}
              >
              </div>
            </div>

            <Link to="/skillDetails">
              View details →
            </Link>
          </article>
        </section>
    </main>

  );
};

export default Skills;
