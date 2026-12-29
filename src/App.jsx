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
    data: restaurants, error
  } = useQuery({
    queryKey: ["restaurants"],
    queryFn: fetchRestaurants,
    staleTime: 60_000 * 5
  });

  const { mutate: addRestaurantMutation } = useMutation({
    mutationFn: addRestaurant,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["restaurants"] }),
    onError: (error) => console.error("레스토랑 추가에 실패했습니다.", error),
  });


  function handleOpenModal(restaurant) {
    setSelectedRestaurant(restaurant);
    setIsRestaurantInfoModalOpen(true);
  }

  function handleCloseModal() {
    setSelectedRestaurant(null);
    setIsRestaurantInfoModalOpen(false);
  }

  if (restaurants === undefined) {
    if (error) return <div>데이터 조회 중 오류가 발생했습니다...</div>
    return <div>레스토랑 목록을 불러오는 중입니다...</div>
  }

  const filteredRestaurants = restaurants.filter(
    (restaurant) => category === "전체" || restaurant.category === category
  );

  return (
    <>
      <Header onOpenAddModal={() => setIsAddModalOpen(true)} />
      {filteredRestaurants.length === 0 ? (
        <p>해당하는 음식점이 없습니다.</p>
      ) : (
        <FilterableRestaurantList
          restaurants={filteredRestaurants}
          onOpenModal={handleOpenModal}
        />
      )}
      <Aside
        isModalOpen={isRestaurantInfoModalOpen}
        selectedRestaurant={selectedRestaurant}
        onCloseModal={handleCloseModal}
        isAddModalOpen={isAddModalOpen}
        onCloseAddModal={() => setIsAddModalOpen(false)}
        onAddRestaurant={addRestaurantMutation}
      />
    </>
  );
}

export default App;
