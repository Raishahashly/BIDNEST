import "./ActiveTenders.css";

import tenders from "../../../data/tenders";

import TenderCard from "./TenderCard";

function ActiveTenders(){

    return(

        <section className="active-tenders">

            <div className="container">

                <h2>

                    Current Active Service Tenders

                </h2>

                <div className="tender-grid">

                    {

                        tenders.map((tender)=>(

                            <TenderCard

                                key={tender.id}

                                tender={tender}

                            />

                        ))

                    }

                </div>

            </div>

        </section>

    )

}

export default ActiveTenders;