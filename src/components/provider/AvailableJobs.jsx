import "./AvailableJobs.css";

import { useEffect, useState } from "react";

import { getAllRequests } from "../../services/requestService";

import JobCard from "./JobCard";

function AvailableJobs(){

    const [jobs,setJobs]=useState([]);

    useEffect(()=>{

        loadJobs();

    },[]);

    async function loadJobs(){

        try{

            const response=await getAllRequests();

            setJobs(response.data);

        }

        catch(error){

            console.log(error);

        }

    }

    return(

<div>

<h2>

Available Jobs

</h2>

<div className="job-grid">

{

jobs.map(job=>(

<JobCard

key={job.id}

job={job}

/>

))

}

</div>

</div>

)

}

export default AvailableJobs;