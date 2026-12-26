import "./App.css";
import { useState } from "react";
import { useSelector } from "react-redux";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

import Header from "./components/header/Header";
import FilterableRestaurantList from "./components/main/FilterableRestaurantList";
import Aside from "./components/aside/Aside";

const restaurantsUrl = "http://localhost:3000/restaurants";

async function fetchRestaurants() {
  const response = await axios.get(restaurantsUrl);
  return response.data;
}

async function addRestaurant(newRestaurant) {
  const response = await axios.post(restaurantsUrl, newRestaurant);
  return response.data;
}

function App() {
  const queryClient = useQueryClient();
  const category = useSelector((state) => state.category.selectedCategory);
  const [isRestaurantInfoModalOpen, setIsRestaurantInfoModalOpen] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const {
    data: restaurants = [],
  } = useQuery({
    queryKey: ["restaurants"],
    queryFn: fetchRestaurants,
    staleTime:60_000*5
  });

  const { mutate: addRestaurantMutation } = useMutation({
    mutationFn: addRestaurant,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["restaurants"] }),
    onError: (error) => console.error("레스토랑 추가에 실패했습니다.", error),
  });

  function handleAddRestaurant(newRestaurant) {
    addRestaurantMutation(newRestaurant);
  }

  function handleOpenModal(restaurant) {
    setSelectedRestaurant(restaurant);
    setIsRestaurantInfoModalOpen(true);
  }

  function handleCloseModal() {
    setSelectedRestaurant(null);
    setIsRestaurantInfoModalOpen(false);
  }
  
  const filteredRestaurants = restaurants.filter(
    (restaurant) => category === "전체" || restaurant.category === category
  );

  return (
    <>
      <Header onOpenAddModal={() => setIsAddModalOpen(true)} />
      <FilterableRestaurantList
        restaurants={filteredRestaurants}
        onOpenModal={handleOpenModal}
      />
      <Aside
        isModalOpen={isRestaurantInfoModalOpen}
        selectedRestaurant={selectedRestaurant}
        onCloseModal={handleCloseModal}
        isAddModalOpen={isAddModalOpen}
        onCloseAddModal={() => setIsAddModalOpen(false)}
        onAddRestaurant={handleAddRestaurant}
      />
    </>
  );
}

export default App;
