import React from 'react';
import { useState, useEffect } from 'react';
import { FaTrashAlt } from 'react-icons/fa';
import { Alert, ProgressBar } from 'react-bootstrap';

interface CityData {
  _id: string;
  city: string;
  state: string;
  __v: number;
}

interface FavouritesProps {
  onClickFavourites: (city: string, state: string) => void;
  updateParentLoading: (newState: boolean) => void;
  updateParentStateStar: (city: string, state: string) => void;

}

const Favourites: React.FC<FavouritesProps> = ({ onClickFavourites, updateParentLoading, updateParentStateStar }) => {
  const [cityData, setCityData] = useState<CityData[]>([]);
  const [fetched, setFetched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [viewAlert, setViewAlert] = useState(false);

  const delay = (ms: any) => new Promise((resolve) => setTimeout(resolve, ms));

  useEffect(() => {
    if (fetched) return;
    const getFavourites = async () => {
      try {
        if (fetched) return;
        setLoading(true);
        await delay(100);
        setProgress(25);
        await delay(100);
        const response = await fetch(`https://vital-axiom-438307-g0.uc.r.appspot.com/getFavourites`);
        setProgress(60);
        await delay(100);
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        setProgress(80);
        await delay(100);

        const data: CityData[] = await response.json();
        setProgress(100);
        setLoading(false);
        setCityData(data);
        setViewAlert(false);
      } catch (error) {
        console.error('Error fetching weather data:', error);
        setViewAlert(true);
      } finally {
        setFetched(true);
        setLoading(false);
      }
    };

    getFavourites();
  }, [fetched, updateParentLoading]);

  const handleDelete = async (id: string) => {
    try {

      const foundCity = cityData.find(cityData => cityData._id === id);
      if (foundCity) {
        updateParentStateStar(foundCity.city ?? '', foundCity.state ?? '');
      } else {
        console.warn('City data not found for ID:', id);
      }

      const response = await fetch(`https://vital-axiom-438307-g0.uc.r.appspot.com/deleteFavourite/${id}`);
      if (!response.ok) {
        throw new Error('Failed to delete the item');
      }
      console.log(`Deleted item with ID: ${id}`);
      setCityData((prevData) => prevData.filter((item) => item._id !== id));
      setCityData((prevData) => prevData.filter((item) => item._id !== id));


    } catch (error) {
      console.error('Error deleting city data:', error);
    }
  };

  return (


    <div>
      {loading && (
        <ProgressBar
          now={progress}
          label={`${progress}%`}
          striped
          animated
          className="w-100 mt-3"
        />
      )}
      {cityData?.length === 0 && !loading && (
        <Alert variant="warning" style={{ marginTop: '60px', marginBottom: '60px' }}>
          Sorry. No records found.
        </Alert>
      )}
      { viewAlert && (
        <Alert variant="warning" style={{ marginTop: '60px', marginBottom: '60px' }}>
          Sorry. No records found.
        </Alert>
      )}


      {cityData.length != 0 && (
        <table style={{ width: '100%', textAlign: 'left', marginTop: '60px', marginBottom: '60px' }}>
          <thead>
            <tr style={{ borderBottom: "0.5px solid #ddd", height: '50px' }}>
              <th>#</th>
              <th>City</th>
              <th>State</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {cityData.map((data, index) => (
              <tr key={data._id} style={{ borderBottom: "0.5px solid #ddd", height: '50px' }}>
                <td>{index + 1}</td>
                <td style={{
                  color: 'blue',
                  textDecoration: 'underline',
                  cursor: 'pointer'
                }} onClick={() => onClickFavourites(data.city, data.state)}>{data.city}</td>
                <td style={{
                  color: 'blue',
                  textDecoration: 'underline',
                  cursor: 'pointer'
                }} onClick={() => onClickFavourites(data.city, data.state)}>{data.state}</td>
                <td>
                  <button onClick={() => handleDelete(data._id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                    <FaTrashAlt />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div >
  );
};


export default Favourites;
