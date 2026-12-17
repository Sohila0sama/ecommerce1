const Order = require("../models/order.model");

exports.getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const matchStage = {
      isDeleted: false,
      status: "delivered",
    };

    if (startDate || endDate) {
      matchStage.orderedAt = {};
      if (startDate) matchStage.orderedAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        matchStage.orderedAt.$lte = end;
      }
    }

    const summary = await Order.aggregate([
      { $match: matchStage },
      { $unwind: "$orderItems" },
      {
        $lookup: {
          from: "users",
          localField: "customer",
          foreignField: "_id",
          as: "customerDetails",
        },
      },
      {
        $unwind: { path: "$customerDetails", preserveNullAndEmptyArrays: true },
      },
      {
        $addFields: {
          itemRevenue: {
            $multiply: ["$orderItems.price", "$orderItems.quantity"],
          },
          customerName: {
            $ifNull: ["$customerDetails.name", "$guestInfo.name"],
          },
          customerEmail: { $ifNull: ["$customerDetails.email", "Guest"] },
        },
      },
      {
        $facet: {
          overallStats: [
            {
              $group: {
                _id: null,
                totalSalesAmount: { $sum: "$itemRevenue" },
                totalQuantity: { $sum: "$orderItems.quantity" },
                totalOfOrders: { $addToSet: "$_id" }, // Count unique orders
              },
            },
            {
              $project: {
                totalSalesAmount: 1,
                totalQuantity: 1,
                totalOfPurchases: { $size: "$totalOfOrders" },
              },
            },
          ],
          topProducts: [
            {
              $group: {
                _id: "$orderItems.product",
                name: { $first: "$orderItems.name" },
                revenue: { $sum: "$itemRevenue" },
                totalQuantity: { $sum: "$orderItems.quantity" },
                productIMG: { $first: "$orderItems.image" },
              },
            },
            { $sort: { revenue: -1 } },
            { $limit: 5 },
          ],
          salesByUser: [
            {
              $group: {
                _id: "$customer",
                name: { $first: "$customerName" },
                email: { $first: "$customerEmail" },
                totalSpent: { $sum: "$itemRevenue" },
                totalQuantity: { $sum: "$orderItems.quantity" },
                totalPurchases: { $addToSet: "$_id" },
              },
            },
            {
              $project: {
                name: 1,
                email: 1,
                totalSpent: 1,
                totalQuantity: 1,
                totalPurchases: { $size: "$totalPurchases" },
              },
            },
            { $sort: { totalSpent: -1 } },
            { $limit: 5 },
          ],
          monthlySales: [
            {
              $group: {
                _id: {
                  year: { $year: "$orderedAt" },
                  month: { $month: "$orderedAt" },
                },
                totalRevenue: { $sum: "$itemRevenue" },
                totalQuantity: { $sum: "$orderItems.quantity" },
                uniqueOrders: { $addToSet: "$_id" },
              },
            },
            {
              $project: {
                totalRevenue: 1,
                totalQuantity: 1,
                totalPurchases: { $size: "$uniqueOrders" },
              },
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } },
          ],
        },
      },
    ]);

    const data = summary[0];

    res.status(200).json({
      status: "success",
      message: `Sales report${startDate ? " from: " + startDate : ""}${endDate ? " to: " + endDate : ""}`,
      data: {
        overallStats: data.overallStats[0] || {
          totalSalesAmount: 0,
          totalQuantity: 0,
          totalOfPurchases: 0,
        },
        topProducts: data.topProducts,
        salesByUser: data.salesByUser,
        monthlySales: data.monthlySales,
      },
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};
