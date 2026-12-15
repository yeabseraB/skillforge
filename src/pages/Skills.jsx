
import React, { useState, useEffect } from "react";
import { fetchSkills } from "../services/api";
import "./Skills.css";

const Skills = () => {
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadSkills = async () => {
            try {
                setLoading(true);
                const data = await fetchSkills();
                setSkills(data.skills || data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadSkills();
    }, []);

    if (loading) return <p>Loading skills...</p>;
    if (error) return <p>Error: {error}</p>;

    return (
        <main className="skills-page">
            <h1>Skills</h1>
            <p>Track your current abilities and identify where to improve.</p>

            {skills.length === 0 ? (
                <p>You haven't added any skills yet.</p>
            ) : (
                <section className="skill-grid">
                    {skills.map((skill) => (
                        <article className="skill-card" key={skill._id}>
                            <h2>{skill.name}</h2>
                            <p>{skill.category}</p>
                            <p>{skill.level}</p>
                        </article>
                    ))}
                </section>
            )}
        </main>
    );
};

export default Skills;
