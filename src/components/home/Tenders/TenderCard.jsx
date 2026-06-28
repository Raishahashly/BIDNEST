import "./TenderCard.css";
import { FaTools } from "react-icons/fa";

function TenderCard({ tender }) {

    return(

        <div className="tender-card">

            <div className="tender-icon">

                <FaTools/>

            </div>

            <h3>{tender.title}</h3>

            <p>

                Budget

                <strong>

                    ₹{tender.budget}

                </strong>

            </p>

            <p>

                Open

                {tender.days} Days

            </p>

            <p>

                {tender.bids} Bids

            </p>

            <button>

                Bid Now

            </button>

        </div>

    )

}

export default TenderCard;