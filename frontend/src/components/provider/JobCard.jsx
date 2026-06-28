import "./JobCard.css";

function JobCard({job}){

return(

<div className="job-card">

<h3>

{job.title}

</h3>

<p>

{job.description}

</p>

<p>

📍 {job.address}

</p>

<p>

💰 ₹{job.budget}

</p>

<p>

📅 {job.preferredDate}

</p>

<div className="status">

{job.status}

</div>

<button>

Submit Bid

</button>

</div>

)

}

export default JobCard;