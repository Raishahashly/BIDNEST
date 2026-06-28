import "./ActiveProjects.css";

import projects from "../../../data/projects";

import ProjectCard from "./ProjectCard";

function ActiveProjects(){

return(

<section className="projects">

<div className="container">

<div className="section-heading">

<h2>

Featured Service Requests

</h2>

<p>

Browse customer requests and submit your best quotation.

</p>

</div>

<div className="project-grid">

{

projects.map(project=>(

<ProjectCard

key={project.id}

project={project}

/>

))

}

</div>

</div>

</section>

)

}

export default ActiveProjects;