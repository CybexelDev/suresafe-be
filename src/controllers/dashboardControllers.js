const Product = require("../models/Product");
const Enquiry = require("../models/Enquiry");

const getDashboardStats = async (req, res) => {
  try {
    // Product stats
    const totalProducts = await Product.countDocuments();
    const inStock = await Product.countDocuments({
      stock: { $gt: 0 },
    });

    // Enquiry stats
    const totalEnquiries = await Enquiry.countDocuments();

    const newEnquiries = await Enquiry.countDocuments({
      status: "new",
    });

    const contactedEnquiries = await Enquiry.countDocuments({
      status: "contacted",
    });

    const closedEnquiries = await Enquiry.countDocuments({
      status: "closed",
    });

    // Last 6 months chart
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);

    const monthlyEnquiries = await Enquiry.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]);

    // Fill missing months with 0
    const enquiriesOverTime = [];

    for (let i = 0; i < 6; i++) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - i));

      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const found = monthlyEnquiries.find(
        (item) =>
          item._id.year === year &&
          item._id.month === month
      );

      enquiriesOverTime.push({
        year,
        month,
        label: date.toLocaleDateString("en-IN", {
          month: "short",
        }),
        count: found ? found.count : 0,
      });
    }

    // Top 5 most enquired products
    const mostEnquiredProducts = await Enquiry.aggregate([
      {
        $group: {
          _id: "$productId",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
      {
        $limit: 5,
      },
      {
        $lookup: {
          from: Product.collection.name,
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      {
        $unwind: {
          path: "$product",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          productId: "$_id",
          name: {
            $ifNull: ["$product.name", "$product.label"],
          },
          count: 1,
        },
      },
    ]);

    // Recent 5 enquiries
    const recentEnquiries = await Enquiry.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("productId", "name label");

    return res.status(200).json({
      success: true,
      dashboard: {
        products: {
          total: totalProducts,
          inStock,
        },

        enquiries: {
          total: totalEnquiries,
          new: newEnquiries,
          contacted: contactedEnquiries,
          closed: closedEnquiries,
        },

        enquiriesOverTime,
        mostEnquiredProducts,
        recentEnquiries,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};

module.exports = {
  getDashboardStats,
};