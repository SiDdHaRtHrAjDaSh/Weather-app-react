import React, { useState, useEffect, useRef, ChangeEvent, FormEvent, useCallback } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { FaSearch, FaStar, FaArrowRight, FaArrowLeft } from 'react-icons/fa';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import { BsSunFill, BsTwitterX } from 'react-icons/bs';
import { InputGroup, ListGroup, Alert } from 'react-bootstrap';
import WeatherTable from './WeatherTable';
import WeatherChart from './WeatherChart';
import { useDispatch, useSelector } from 'react-redux';
import { setWeatherData, clearWeatherData } from './store/weatherSlice';
import { setWeatherDataHourly, clearWeatherDataHourly } from './store/weatherHourlySlice';
import { Carousel } from 'react-bootstrap';
import { Tab, Nav } from 'react-bootstrap';
import { RootState } from './store';
import { WeatherData } from './types';
import { WeatherDataHourly } from './types';
import { Button, Card, Form, Container, Row, Col, ProgressBar } from 'react-bootstrap';
import DayDetails from './DayDetails';
import Favourites from './Favourites';
import './WeatherForm.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import Meteogram from './Meteogram';

const states = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan",
  "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
  "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma",
  "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee",
  "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"
];

const WeatherForm: React.FC = () => {
  const [street, setStreet] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [state, setState] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [city2, setCity2] = useState<string>('');
  const [state2, setState2] = useState<string>('');
  const [city3, setCity3] = useState<string>('');
  const [state3, setState3] = useState<string>('');
  const [autodetect, setAutodetect] = useState<boolean>(false);
  const [activeTabtertiary, setActiveTabTertiary] = useState<string>('result');
  const [dataAvailable, setDataAvailable] = useState<boolean>(false);
  const [carousalIndex, setcarousalIndex] = useState(1);
  const [index, setIndex] = useState<number>(0);
  const [favRerender, setFavRerender] = useState<boolean>(false);
  const [activeButton, setActiveButton] = useState('results');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [favState, setFavState] = useState<string>('star');
  const [loading, setLoading] = useState<boolean>(false);
  const [fromFavourites, setFromFavourites] = useState<boolean>(false);
  const [searchDisabled, setSearchDisabled] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);
  const [progress2, setProgress2] = useState<number>(0);
  const [selectedState, setSelectedState] = useState('');
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const [daystring, setDayString] = useState<string>('');
  const [tmrwError, setTmrwError] = useState<boolean>(false);

  const dropdownStyles: React.CSSProperties = {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    zIndex: 1000,
  };

  const updateDay = (value: string) => {
    setDayString(value);

  }

  const dispatch = useDispatch();
  const weatherData = useSelector((state: RootState) => state.weather.weatherData) as WeatherData | null;
  const weatherDataHourly = useSelector((state: RootState) => state.weatherHourly.weatherDataHourly) as WeatherDataHourly | null;
  const getTweetLink = () => {
    var tweetLink = `https://twitter.com/intent/tweet?text=The%20temperature%20in%20`;
    if (weatherData) {
      if(autodetect){
        tweetLink = `https://twitter.com/intent/tweet?text=The%20temperature%20in%20${city2},%20${state2}%20on%20${daystring}%20is%20${weatherData?.next[index].values.temperatureApparent}%20and%20the%20conditions%20are%20${weatherData.next[index].forecast}%20%23CSCI571WeatherForecast`;
      }
      else if(fromFavourites){
        tweetLink = `https://twitter.com/intent/tweet?text=The%20temperature%20in%20${city3},%20${state3}%20on%20${daystring}%20is%20${weatherData?.next[index].values.temperatureApparent}%20and%20the%20conditions%20are%20${weatherData.next[index].forecast}%20%23CSCI571WeatherForecast`;
      }
      else{
        tweetLink = `https://twitter.com/intent/tweet?text=The%20temperature%20in%20${street},%20${city},%20${state}%20on%20${daystring}%20is%20${weatherData?.next[index].values.temperatureApparent}%20and%20the%20conditions%20are%20${weatherData.next[index].forecast}%20%23CSCI571WeatherForecast`;
      }
    }
    
    return tweetLink; 
    
  }
  

  useEffect(() => {
    const getSavedState = async () => {
      if (!autodetect) {
        try {
          const url = `https://vital-axiom-438307-g0.uc.r.appspot.com/checkLocation?city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}`;
          const response = await fetch(url);
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          const data = await response.text();
          if (data === 'exists') {
            setFavState('starSaved');
          } else {
            setFavState('star');
          }
        } catch (error) {
          console.error('Error making GET request:', error);
        }
      }
    };
    if (dataAvailable) {
      getSavedState();
    }
  }, [city, state, dataAvailable]);


  useEffect(() => {
    const getSavedState = async () => {
      try {
        const url = `https://vital-axiom-438307-g0.uc.r.appspot.com/checkLocation?city=${encodeURIComponent(city2)}&state=${encodeURIComponent(state2)}`;
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.text();
        if (data === 'exists') {
          setFavState('starSaved');
        } else {
          setFavState('star');
        }
      } catch (error) {
        console.error('Error making GET request:', error);
      }
    };
    if (dataAvailable) {
      getSavedState();
    }
  }, [city2, state2, dataAvailable]);

  /*
      Reference from chatgpt Lines: 11
      Prompt: Give me an example to implement a bootstrap loader 
  */
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading && progress < 100) {
      interval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 20, 60));
      }, 200);
    } else if (!loading) {
      setProgress(0);
    }
    return () => clearInterval(interval);
  }, [loading, progress]);


  useEffect(() => {
    if (autodetect) {
      setSearchDisabled(!autodetect);
    }
    else {
      setSearchDisabled(!(state != '' && city != '' && street != ''));
    }
  }, [street, city, state, autodetect]);

  useEffect(() => {
    if (city.trim()) {
      const debounceFetch = setTimeout(async () => {
        const results = await getSuggestions(city);

        setSuggestions(results);
        setIsDropdownVisible(true);
      }, 300);
      return () => clearTimeout(debounceFetch);
    } else {
      setSuggestions([]);
      setIsDropdownVisible(false);
    }
  }, [city]);

  const updateParentLoading = (newState: boolean) => {
    setLoading(newState);
  };

  const showDayDetails = (dayindex: number) => {
    setIndex(dayindex);
    setcarousalIndex(1);
  }

  const changeStreet = (event: React.ChangeEvent<HTMLInputElement>): void => {
    setStreet(event.target.value);
  };

  const changeState = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedState(event.target.value);
    setState(event.target.value);
  };

  const changeSuggestion = (suggestion: string) => {
    setIsDropdownVisible(false);
    setCity(suggestion);
    setSuggestions([]);
    setIsDropdownVisible(false);
  };

  /*
      Reference from chatgpt Lines: 8
      Prompt: I have an input element in the form of a Form.control, is there a way to internally validate this using library functions? 
  */
  const handleValidation: React.FocusEventHandler<HTMLInputElement | HTMLSelectElement> = (event) => {
    const { id, value } = event.target;
    var inputElement = document.getElementById(id) as HTMLInputElement | HTMLSelectElement;
    if (!value || value === "") {

      if (inputElement) {
        if (!inputElement.checkValidity()) {
          inputElement.classList.add("is-invalid");
        }
      }
    } else {
      inputElement.classList.remove("is-invalid");
    }
  };
  const changeCity = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCity(event.target.value);
  };

  const toggleAutodetect = async (e: ChangeEvent<HTMLInputElement>) => {
    setAutodetect(e.target.checked);

    var url = "https://ipinfo.io?token=1b3c40a62a2191";
    await fetch(url)
      .then(response => response.json())
      .then(geoLocationData => {

        setCity2(geoLocationData.city);
        setState2(geoLocationData.region);
        setSearchDisabled(false);
        setLocation(geoLocationData.loc);
        setAddress(geoLocationData.city + ", " + geoLocationData.region);
      })
      .catch(error => {
        console.error('Error:', error);
      });

  };

  const clearForm = () => {
    setLoading(false);
    setProgress(0);
    setProgress2(0);
    setStreet('');
    setCity('');
    setState('');
    setSelectedState('');
    setCity2('');
    setCity3('');
    setState2('');
    setState3('');
    setTmrwError(false);
    setFromFavourites(false);
    setAutodetect(false);
    dispatch(clearWeatherData());
    setDataAvailable(false);
  };

  const submitForm = async (e: FormEvent) => {
    e.preventDefault();

    if (!autodetect && (!street || !city || !state)) {
      return;
    }

    setLoading(true);
    setTmrwError(false);
    setFromFavourites(false);
    setActiveTabTertiary('result');
    setActiveButton('results');

    const params = new URLSearchParams({
      street: street,
      city: city,
      state: state,
      autoDetect: String(autodetect),
      address: String(address),
      location: String(location)
    });

    try {

      const response = await fetch(`https://vital-axiom-438307-g0.uc.r.appspot.com/getweather?${params.toString()}`);
      if (!response.ok) {
        setTmrwError(true);
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      dispatch(setWeatherData(data));
      setProgress(80);
      setDataAvailable(true);
      setcarousalIndex(0);

      const { latitude, longitude } = data.coordinates;

      const urlHourly = 'https://vital-axiom-438307-g0.uc.r.appspot.com/getweatherHourly';
      const urlParams = new URLSearchParams({
        lat: latitude.toString(),
        long: longitude.toString(),
      });

      const hourlyResponse = await fetch(`${urlHourly}?${urlParams.toString()}`);
      if (!hourlyResponse.ok) {
        setTmrwError(true);
        throw new Error('Network response was not ok');
      }
      const hourlyData = await hourlyResponse.json();
      dispatch(setWeatherDataHourly(hourlyData));
      setProgress(100);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setTmrwError(true);
      setDataAvailable(false);
      setLoading(false);
    }
  };


  const weatherSlide = () => {
    setcarousalIndex(carousalIndex === 0 ? 1 : carousalIndex - 1);
  };

  const detailsSlide = () => {
    setcarousalIndex(carousalIndex === 1 ? 0 : carousalIndex + 1);
  };

  const FavRerenderOnClick = () => {
    setFavRerender((prev) => !prev);
  };

  const getSuggestions = useCallback(async (value: string) => {

    try {
      const response = await fetch(`https://vital-axiom-438307-g0.uc.r.appspot.com/autocomplete?input=${encodeURIComponent(value)}`);
      const data = await response.json();

      if (data.status === "OK") {
        const suggestions = data.predictions.map((item: any) => item.terms[0].value);
        return suggestions;
      }
    } catch (error) {
      console.error("Error fetching autocomplete data:", error);
      return [];
    }
  }, []);


  const operateLocation = async () => {

    console.log('fromFavourites', fromFavourites);

    if (favState == 'star') {
      try {

        if (autodetect) {
          var url = `https://vital-axiom-438307-g0.uc.r.appspot.com/saveLocation?city=${encodeURIComponent(city2)}&state=${encodeURIComponent(state2)}`;
        }
        else if (fromFavourites) {
          var url = `https://vital-axiom-438307-g0.uc.r.appspot.com/saveLocation?city=${encodeURIComponent(city3)}&state=${encodeURIComponent(state3)}`;
        }
        else {
          var url = `https://vital-axiom-438307-g0.uc.r.appspot.com/saveLocation?city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}`;
        }
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.text();

      } catch (error) {
        console.error('Error making GET request:', error);
      }
      setFavState('starSaved');
    }
    else if (favState == 'starSaved') {
      try {
        if (autodetect) {
          var url = `https://vital-axiom-438307-g0.uc.r.appspot.com/deleteLocation?city=${encodeURIComponent(city2)}&state=${encodeURIComponent(state2)}`;
        }
        else if (fromFavourites) {
          console.log('here');
          var url = `https://vital-axiom-438307-g0.uc.r.appspot.com/deleteLocation?city=${encodeURIComponent(city3)}&state=${encodeURIComponent(state3)}`;
        }
        else {
          var url = `https://vital-axiom-438307-g0.uc.r.appspot.com/deleteLocation?city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}`;
        }
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.text();

      } catch (error) {
        console.error('Error making GET request:', error);
      }
      setFavState('star');
    }
  }


  const setStarOnDelete = (cityData: string, stateData: string) => {
    if (cityData == city && stateData == state) {
      setFavState('star');
    }
    if (autodetect && cityData == city2 && stateData == state2) {
      setFavState('star');
    }
  }

  const showFavouriteData = async (city: string, state: string) => {
    try {
      setCity3(city);
      setState3(state);
      setLoading(true);
      setProgress(0);
      setIndex(0);
      const params = new URLSearchParams({
        city: city,
        state: state
      });
      const response = await fetch(`https://vital-axiom-438307-g0.uc.r.appspot.com/getweather?street=${params.toString()}`);
      setProgress(25);
      console.log(response);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      console.log()
      const data = await response.json();
      setProgress(40);
      console.log(data);

      const { latitude, longitude } = data.coordinates;

      const urlHourly = 'https://vital-axiom-438307-g0.uc.r.appspot.com/getweatherHourly';
      const urlParams = new URLSearchParams({
        lat: latitude.toString(),
        long: longitude.toString(),
      });
      setProgress(60);
      const hourlyResponse = await fetch(`${urlHourly}?${urlParams.toString()}`);
      setProgress(75);
      if (!hourlyResponse.ok) {
        setTmrwError(true);
        throw new Error('Network response was not ok');
      }
      const hourlyData = await hourlyResponse.json();
      setProgress(90);
      dispatch(setWeatherDataHourly(hourlyData));


      dispatch(setWeatherData(data));
      setDataAvailable(true);
      setCity3(city);
      setState3(state);
      setFromFavourites(true);
      setTmrwError(false);
      console.log(weatherData);
      setProgress(100);
      setLoading(false);

    } catch (error) {
      setLoading(false);
      setProgress(0);
      setTmrwError(true);
      setDataAvailable(false);
      console.error('Error fetching weather data:', error);
    }
    setActiveTabTertiary('result');
    setcarousalIndex(0);
    setActiveButton('results');
    setFavState('starSaved');

  }

  return (
    <Container className="mt-5">
      <Card className="p-4" id="weatherCard">
        <h2 className="text-center mb-4"> Weather Search ⛅ </h2>
        <Form onSubmit={submitForm}>
          <Form.Group controlId='street' className="mb-3">
            <Row className="align-items-center justify-content-center">
              <Col xs={12} md={3} className="labelCol text-start text-md-center" >
                <Form.Label> Street<span className="text-danger">*</span> </Form.Label>
              </Col>
              <Col xs={12} md={9}>
                <Form.Control value={street} type="text" required={!autodetect} disabled={autodetect} onBlur={handleValidation as unknown as React.FocusEventHandler<any>} onChange={changeStreet} />
                <div className='invalid-feedback'>Please enter a valid street</div>
              </Col>
            </Row>
          </Form.Group>
          <Form.Group controlId='city' className="mb-3">
            <Row className="align-items-center justify-content-center">
              <Col xs={12} md={3} className="labelCol text-start text-md-center">
                <Form.Label> City<span className="text-danger">*</span> </Form.Label>
              </Col>
              <Col xs={12} md={9}>
                {/* reference from ChatGPT: lines 10
                Prompt: I have an input field which needs to implement google location autofilling, give me an example of implementing this using bootstrap form components, handle the visibility of dropdown on successful fetch of location suggestions    
            */}
                <div style={{ position: 'relative', width: '100%' }}>
                  <InputGroup>
                    <Form.Control
                      type="text"
                      id='city'
                      required={!autodetect}
                      disabled={autodetect}
                      value={city}
                      onBlur={handleValidation as unknown as React.FocusEventHandler<any>}
                      onChange={changeCity}
                    />
                    <div className='invalid-feedback'>Please enter a valid street</div>
                  </InputGroup>

                  {isDropdownVisible && suggestions.length > 0 && (
                    <ListGroup style={dropdownStyles}>
                      {suggestions.map((suggestions, index) => (
                        <ListGroup.Item
                          key={index}
                          action
                          onClick={() => { changeSuggestion(suggestions); setIsDropdownVisible(false); }}
                        >
                          {suggestions}
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  )}
                </div>
              </Col>
            </Row>
          </Form.Group>
          <Form.Group controlId='state' className="mb-3">
            <Row className="align-items-center justify-content-center">
              <Col xs={12} md={3} className="labelCol text-start text-md-center">
                <Form.Label> State<span className="text-danger">*</span> </Form.Label>
              </Col>
              <Col xs={12} md={9}>
                <div>
                  <Col xs={12} md={5}>
                    <Form.Select
                      className="w-100 w-md-50"
                      value={selectedState}
                      required={!autodetect}
                      disabled={autodetect}
                      onBlur={handleValidation}
                      onChange={changeState}
                    >
                      <option value="">Select your State</option>
                      {states.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>
                  <div className='invalid-feedback'>Please enter a valid city</div>
                </div>
              </Col>
            </Row>
            <hr></hr>
          </Form.Group>
          <Form.Group className="mb-3 d-flex align-items-center" id="autoDetect">
            <Col className="text-md-end">
              <Form.Label className="me-2 fs-7 fs-md-5">
                Autodetect Location <span className="text-danger">*</span>
              </Form.Label>
            </Col>
            <Col className="text-md-start">
              <Form.Check
                type="checkbox"
                label={<span className="fs-7 fs-md-5">Current Location</span>}
                checked={autodetect}
                onChange={toggleAutodetect}
              />
            </Col>

          </Form.Group>
          <div className="d-flex justify-content-center mb-3">
            <Button disabled={searchDisabled} type="submit" variant="primary" className="d-flex align-items-center me-2" id="searchButton">
              <FaSearch className="me-2" /> Search
            </Button>
            <Button type="button" id="clearButton" variant="secondary" onClick={clearForm}>
              <i className='bi bi-list-nested'></i> Clear
            </Button>
          </div>
        </Form>
      </Card>

      <div className="buttonContainers">
        <Button
          variant={activeButton === 'results' ? 'info' : 'light'}
          className="mt-3"
          id="resultsButton"
          onClick={() => { setActiveTabTertiary('result'); setActiveButton('results') }}
        >
          Results
        </Button>

        <Button
          variant={activeButton === 'fav' ? 'info' : 'light'}
          className="mt-3"
          id="favButton"
          onClick={() => { FavRerenderOnClick(); setActiveTabTertiary('fav'); setActiveButton('fav') }}
        >
          Favourites
        </Button>
      </div>
      {loading && (
        <ProgressBar
          now={progress}
          label={`${progress}%`}
          striped
          animated
          className="w-100 mt-3"
        />
      )}


      <>
        {dataAvailable && activeTabtertiary == 'result' && (
          <>
            <Carousel activeIndex={carousalIndex} controls={false} indicators={false} interval={null}>
              <Carousel.Item style={{ textAlign: 'center' }}>
                <h4 className="heading" style={{ marginTop: '60px' }}>Forecast at {weatherData ? weatherData.coordinates.address : null}</h4>
              </Carousel.Item>
              <Carousel.Item>
              </Carousel.Item>
            </Carousel>
          </>
        )}
        <Tab.Container activeKey={activeTabtertiary}>
          <Tab.Content>
            <Tab.Pane eventKey="result">
              <div className="detailsButtonContainer" style={{ justifyContent: 'center' }}>
                {tmrwError && (
                  <Alert variant="danger" style={{ textAlign: 'center', marginTop: '60px', marginBottom: '60px' }}>
                    An error occurred. Please try again later.
                  </Alert>
                )}

              </div>
              {dataAvailable && (
                <Carousel activeIndex={carousalIndex} controls={false} indicators={false} interval={null}>
                  <Carousel.Item>
                    {dataAvailable && (
                      <>
                        <div
                          style={{
                            display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '1rem', justifyContent: 'flex-end'
                          }}
                        >
                          <Button
                            variant="link"
                            id="saveFav"
                            onClick={() => operateLocation()}
                            style={{ marginTop: '1rem', padding: '0px' }}
                          >
                            <FaStar id={favState} />
                          </Button>
                          <Button
                            variant="info"
                            className="mt-3"
                            id='detailsButtonright'
                            onClick={detailsSlide}
                          >
                            Details
                            <FaArrowRight style={{ marginRight: '8px' }} />
                          </Button>
                        </div>
                      </>
                    )}
                    <Tab.Container defaultActiveKey="dayView">
                      <Nav variant="tabs" className="mt-3">
                        <Nav.Item>
                          <Nav.Link eventKey="dayView" className='fs-8 fs-md-5'>Day view</Nav.Link>
                        </Nav.Item>
                        <Nav.Item>
                          <Nav.Link eventKey="chart1" className='fs-8 fs-md-5'>Daily Temp Chart</Nav.Link>
                        </Nav.Item>
                        <Nav.Item>
                          <Nav.Link eventKey="meteogram" className='fs-8 fs-md-5'>Meteogram</Nav.Link>
                        </Nav.Item>
                      </Nav>
                      <Tab.Content className="mt-3">
                        <Tab.Pane eventKey="dayView">
                          <WeatherTable weatherData={weatherData} onRowClick={showDayDetails} />
                        </Tab.Pane>
                        <Tab.Pane eventKey="chart1">
                          <WeatherChart weatherData={weatherData} />
                        </Tab.Pane>
                        <Tab.Pane eventKey="meteogram">
                          <Meteogram weatherDataHourly={weatherDataHourly} id={'test'} />
                        </Tab.Pane>
                      </Tab.Content>
                    </Tab.Container>
                  </Carousel.Item>

                  <Carousel.Item>
                    {dataAvailable && (
                      <>
                        <div
                          style={{
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginTop: '1rem',
                          }}
                        >
                          <Button
                            variant="info"
                            className="mt-3"
                            id='detailsButtonleft'
                            onClick={weatherSlide}
                          >
                            <FaArrowLeft style={{ marginRight: '8px' }} />
                            List
                          </Button>
                          <div style={{ textAlign: 'center' }}>
                            <h4 className="fs-6 fs-md-5" style={{ margin: 0 }}>{daystring}</h4>
                          </div>
                          <Button
                            className="mt-3"
                            id="tweetButton"
                            onClick={() => window.open(getTweetLink(), '_blank')}
                          >
                            <BsTwitterX id="twitterIcon" />
                          </Button>
                        </div>
                      </>
                    )}
                    <DayDetails weatherData={weatherData} index={index} sendDay={updateDay} />
                  </Carousel.Item>
                </Carousel>
              )}
            </Tab.Pane>
            <Tab.Pane eventKey="fav">
              <Favourites key={favRerender ? 'fav1' : 'fav2'} onClickFavourites={showFavouriteData} updateParentLoading={updateParentLoading} updateParentStateStar={setStarOnDelete} />
            </Tab.Pane>
          </Tab.Content>
        </Tab.Container>
        <div className='mb-5'></div>
      </>
    </Container>

  );
};

export default WeatherForm;
