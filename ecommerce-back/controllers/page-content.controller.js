const PageContent = require("../models/page-content.model");
const AppError = require("../utilities/app-error.utility");
const catchAsync = require("../utilities/catch-async.utility");
const cache = require("../utilities/cache.utility");

exports.getPageContent = catchAsync(async (req, res, next) => {
  const { page } = req.params;
  const cacheKey = `page_${page}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ status: "success", data: { content: cached } });

  let pageContent = await PageContent.findOne({ page });
  if (!pageContent) {
    pageContent = await PageContent.create({ page, content: {} });
  }

  cache.set(cacheKey, pageContent);
  res.json({ status: "success", data: { content: pageContent } });
});

exports.updatePageContent = catchAsync(async (req, res, next) => {
  const { page } = req.params;
  const { content } = req.body;

  const pageContent = await PageContent.findOneAndUpdate(
    { page },
    { content },
    { new: true, upsert: true, runValidators: true },
  );

  cache.del(`page_${page}`);
  res.json({ status: "success", data: { content: pageContent } });
});

exports.getAllPages = catchAsync(async (req, res) => {
  const pages = await PageContent.find();
  res.json({ status: "success", data: { pages } });
});
