import { useDispatch, useSelector } from "react-redux"
import type { AppDispatch } from "./index"
import type { Settings } from "./storeTypes"

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<Settings>()
