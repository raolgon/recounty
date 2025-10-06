import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import recountyDemoVideo from '../assets/recounty_light_1.mp4';

function Home() {
  return (
    <Layout>
      <div className="min-h-screen bg-base-100">
        <div className="hero min-h-screen">
          <div className="hero-content text-center max-w-6xl">
            <div className="flex flex-col md:grid md:grid-cols-2 md:gap-8 items-center">
              <div className="max-w-md">
                <h1 className="text-5xl font-bold">
                  Count the attendance of your events
                  <span className="text-primary"> faster</span>
                </h1>
                <p className="py-6 text-lg">
                  Get the total assistance of your events, update them in realtime and share them with your team fast
                </p>
                <div className="flex flex-col gap-3">
                  <Link to="/counter" className="btn btn-primary btn-lg">
                    Start Counting Now
                  </Link>
                </div>
              </div>

              <div className="hidden md:flex justify-center items-center w-full max-w-lg">
                <video
                  src={recountyDemoVideo}
                  className="w-full h-auto max-w-xs rounded-lg shadow-lg"
                  autoPlay
                  loop
                  muted
                  playsInline
                  title="Recounty demo showing attendance counting interface"
                />
              </div>

              <div className="md:hidden w-full mt-8">
                <video
                  src={recountyDemoVideo}
                  className="w-full h-auto max-w-xs mx-auto rounded-lg shadow-lg"
                  autoPlay
                  loop
                  muted
                  playsInline
                  title="Recounty demo showing attendance counting interface"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Home;
