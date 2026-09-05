import asyncHandler from "../middleware/asyncHandler.js";
import {
  createReviewService,
  getServiceReviewsService,
} from "../services/reviewServices.js";

export const createReview = asyncHandler(async (req, res) => {
  const { booking, rating, comment } = req.body;

  const review = await createReviewService(
    booking,
    req.user.userId,
    rating,
    comment,
  );

  return res.status(201).json({
    message: "Review created successfully",
    data: review,
  });
});

export const getServiceReviews = asyncHandler(async (req, res) => {
  const { reviews, averageRating, reviewCount } =
    await getServiceReviewsService(req.params.id);

  return res.status(200).json({
    message: "Reviews Fetched Successfully",
    averageRating,
    reviewCount,
    data: reviews,
  });
});
