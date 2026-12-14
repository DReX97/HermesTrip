function Home({ onExplore }) {
    return (
        <>
            <section className="hero-panel cut">
                <p className="section-label">
                    Expedition Control
                </p>

                <h1 className="hero-title">
                    YOUR TRIP.
                    <br />
                    <span>YOUR ADVENTURE.</span>
                </h1>

                <p className="muted-text">
                    Plan your journey. Manage your budget.
                    <br />
                    Explore without limits.
                </p>

                <button
                    className="btn btn-primary cut-sm"
                    onClick={onExplore}
                >
                    START YOUR JOURNEY →
                </button>
            </section>

            <section className="mt-4">
                <p className="section-label">
                    System Capabilities
                </p>

                <h2>THE EXPEDITION TOOLKIT</h2>

                <div className="row g-3">
                    <div className="col-md-4">
                        <article className="panel cut h-100">
                            <span className="section-label">01 /</span>
                            <h3>Trip Planning</h3>
                            <p className="muted-text">
                                Set your destination, travel dates
                                and budget.
                            </p>
                        </article>
                    </div>

                    <div className="col-md-4">
                        <article className="panel cut h-100">
                            <span className="section-label">02 /</span>
                            <h3>Itinerary Management</h3>
                            <p className="muted-text">
                                Organise your activities and plan
                                each day of your adventure.
                            </p>
                        </article>
                    </div>

                    <div className="col-md-4">
                        <article className="panel cut h-100">
                            <span className="section-label">03 /</span>
                            <h3>Smart Budget Tracking</h3>
                            <p className="muted-text">
                                Track expenses and discover how
                                much of your budget remains.
                            </p>
                        </article>
                    </div>
                </div>
            </section>
        </>
    );
}

export default Home;
