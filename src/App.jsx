import "./App.css";
import Header from "./components/header/Header";
import FilterableRestaurantList from "./components/main/FilterableRestaurantList";
import Aside from "./components/aside/Aside";

import { RESTAURANTS } from "./data/restaurants";
import { useState, useEffect } from "react";

import { useSelector, useDispatch } from "react-redux";
import { setCategory } from "./store/categorySlice";

import { useQuery } from "@tanstack/react-query";
import axios from "axios";

function App() {
  const queryClinet = useQueryClient();
  const category = useSelector(
    (state) => state.category.selectedCategory
  );

  const dispatch = useDispatch();

  const [isRestaurantInfoModalOpen, setIsRestaurantInfoModalOpen] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const {
    data: restaurants = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ["restaurants"],
    queryFn: fetchRestaurants,
  });

  const fetchRestaurants = async () => {
    const response = await axios.get("https://locoalhost:3000/restaurants");
    return response.data;
  }



  const handleAddRestaurant = async (newRestaurant) => {
    try {
      await axios.post("http://localhost:3000/restaurants", newRestaurant);
      await queryClinet.invalidQueries({ queryKey: ["restaurants"] });
    } catch (error) {
      console.error("레스토랑 추가에 실패했습니다.", error);
    }
  };

  if(isPending) return <div>로딩중입니다...</div>
  if(isError)return<div>데이터 조회중 오류가 발생했습니다.</div>

  const filteredRestaurants = restaurants.filter(
    (restaurant) =>
      category === "전체" || restaurant.category === category
  );

  function handleChangeCategory(newCategory) {
    dispatch(setCategory(newCategory));
  }

  function handleOpenModal(restaurant) {
    setSelectedRestaurant(restaurant);
    setIsRestaurantInfoModalOpen(true);
  }

  function handleCloseModal() {
    setSelectedRestaurant(null);
    setIsRestaurantInfoModalOpen(false);
  }

  function handleOpenAddModal() {
    setIsAddModalOpen(true);
  }

  function handleCloseAddModal() {
    setIsAddModalOpen(false);
  }

  return (
    <>
      <Header
        onOpenAddModal={handleOpenAddModal}
      />
      <FilterableRestaurantList
        restaurants={filteredRestaurants}
        onOpenModal={handleOpenModal}
      />
      <Aside
        isModalOpen={isRestaurantInfoModalOpen}
        selectedRestaurant={selectedRestaurant}
        onCloseModal={handleCloseModal}

        isAddModalOpen={isAddModalOpen}
        onCloseAddModal={handleCloseAddModal}
        onAddRestaurant={handleAddRestaurant}
      />
    </>
  );
}

export default App;
