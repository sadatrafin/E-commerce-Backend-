const mongoose = require("mongoose");
const slugify = require("slugify");
const Category = require("../models/category.model");
const Subcategory = require("../models/subcategory.model");

const apiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

exports.createCategoryController = asyncHandler(async (req, res) => {
  const { name, image, isActive } = req.body;

  if (typeof name !== "string" || !name.trim()) {
    return apiResponse(res, 400, "Category name is required");
  }

  if (typeof image !== "string" || !image.trim()) {
    return apiResponse(res, 400, "Category image is required");
  }

  const normalizedName = name.trim();
  const existingCategory = await Category.findOne({
    name: normalizedName,
  });

  if (existingCategory) {
    return apiResponse(res, 409, "Category already exists");
  }

  const category = await Category.create({
    name: normalizedName,
    image: image.trim(),
    isActive: isActive ?? true,
    slug: slugify(normalizedName, {
      replacement: "-",
      lower: true,
      trim: true,
    }),
  });

  return apiResponse(res, 201, "Category created successfully", category);
});

exports.getAllCategoriesController = asyncHandler(async (req, res) => {
  const categories = await Category.find({}).select("name slug image");

  return apiResponse(
    res,
    200,
    "Categories fetched successfully",
    {
      categories,
    }
  );
});

exports.getSingleCategoryController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return apiResponse(res, 400, "Invalid category ID");
  }

  const category = await Category.findById(id)
    .populate("subcategories")
    .populate("products");

  if (!category) {
    return apiResponse(res, 404, "Category not found");
  }

  return apiResponse(res, 200, "Category fetched successfully", category);
});

exports.updateCategoryController = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, image, isActive } = req.body;

  if (!mongoose.isValidObjectId(id)) {
    return apiResponse(res, 400, "Invalid category ID");
  }

  const category = await Category.findById(id);

  if (!category) {
    return apiResponse(res, 404, "Category not found");
  }

  if (name !== undefined) {
    if (typeof name !== "string") {
      return apiResponse(res, 400, "Category name must be a string");
    }

    const normalizedName = name.trim();

    if (!normalizedName) {
      return apiResponse(res, 400, "Category name cannot be empty");
    }

    const existingCategory = await Category.findOne({
      name: normalizedName,
      _id: { $ne: id },
    });

    if (existingCategory) {
      return apiResponse(res, 409, "Category name already exists");
    }

    category.name = normalizedName;
    category.slug = slugify(normalizedName, {
      replacement: "-",
      lower: true,
      trim: true,
    });
  }

  if (image !== undefined) {
    category.image = image;
  }

  if (isActive !== undefined) {
    category.isActive = isActive;
  }

  await category.save();

  return apiResponse(res, 200, "Category updated successfully", category);
});

exports.deleteCategoryController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return apiResponse(res, 400, "Invalid category ID");
  }

  const category = await Category.findById(id);

  if (!category) {
    return apiResponse(res, 404, "Category not found");
  }

  const subcategoryCount = await Subcategory.countDocuments({
    category: id,
  });

  if (subcategoryCount > 0) {
    return apiResponse(
      res,
      400,
      "Cannot delete category. Please delete its subcategories first."
    );
  }

  await category.deleteOne();

  return apiResponse(res, 200, "Category deleted successfully");
});

exports.toggleCategoryStatusController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return apiResponse(res, 400, "Invalid category ID");
  }

  const category = await Category.findById(id);

  if (!category) {
    return apiResponse(res, 404, "Category not found");
  }

  category.isActive = !category.isActive;

  await category.save();

  return apiResponse(
    res,
    200,
    `Category ${category.isActive ? "activated" : "deactivated"} successfully`,
    {
      _id: category._id,
      name: category.name,
      isActive: category.isActive,
    }
  );
});