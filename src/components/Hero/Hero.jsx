import "./Hero.css";

function Hero() {
  return (
    <section className="hero">

      <div className="hero-left">

        <h1>
          Find Trusted Service Professionals
        </h1>

        <p>
          Post your work, receive competitive bids, and hire the best
          provider for your budget.
        </p>

        <div className="search-box">

          <input
            type="text"
            placeholder="📍 Where?"
          />

          <input
            type="text"
            placeholder="🔧 What service do you need?"
          />

          <input
            type="number"
            placeholder="₹ Budget"
          />

          <button>
            Get Quotes
          </button>

        </div>

      </div>

      <div className="hero-right">

        <div className="hero-card">

          <span className="badge">
            Featured Project
          </span>

          <h2>
            Kitchen Renovation
          </h2>

          <p>
            Budget: ₹25,000
          </p>

          <p>
            8 Providers Interested
          </p>

          <button>
            View Details
          </button>

        </div>

      </div>

    </section>
  );
}

export default Hero;