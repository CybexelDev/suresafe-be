const Product = require("../models/Product");
const Enquiry = require("../models/Enquiry");

const getDashboardStats = async (req, res) => {
  try {
    // Product stats
// Product stats
const totalProducts = await Product.countDocuments({
  isActive: true,
});

const inStock = await Product.countDocuments({
  isActive: true,
  inStock: true,
  stock: { $gt: 0 },
});

const outOfStock = await Product.countDocuments({
  isActive: true,
  $or: [
    { inStock: false },
    { stock: 0 },
  ],
});
    // Enquiry status stats
    const totalEnquiries = await Enquiry.countDocuments();

    const pendingEnquiries = await Enquiry.countDocuments({
      status: "Pending",
    });

    const reviewedEnquiries = await Enquiry.countDocuments({
      status: "Reviewed",
    });

    const quotedEnquiries = await Enquiry.countDocuments({
      status: "Quoted",
    });

    const completedEnquiries = await Enquiry.countDocuments({
      status: "Completed",
    });

    const cancelledEnquiries = await Enquiry.countDocuments({
      status: "Cancelled",
    });

    // Last 6 months
    const startDate = new Date();
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);
    startDate.setMonth(startDate.getMonth() - 5);

    const monthlyData = await Enquiry.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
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
    ]);

    // Fill empty months with 0
    const enquiriesOverTime = [];

    for (let i = 0; i < 6; i++) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - i));

      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const existing = monthlyData.find(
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
        count: existing ? existing.count : 0,
      });
    }

    // Most enquired products
    const mostEnquiredProducts = await Enquiry.aggregate([
      {
        $unwind: "$items",
      },
      {
        $group: {
          _id: "$items.product",
          name: { $first: "$items.productName" },
          count: { $sum: 1 },
          totalQuantity: { $sum: "$items.quantity" },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
      {
        $limit: 5,
      },
      {
        $project: {
          _id: 0,
          productId: "$_id",
          name: 1,
          count: 1,
          totalQuantity: 1,
        },
      },
    ]);

    // Recent enquiries
    const recentEnquiries = await Enquiry.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select(
        "enquiryId customerName companyName mobileNumber email status createdAt items"
      );

    return res.status(200).json({
      success: true,
      dashboard: {
      products: {
  total: totalProducts,
  inStock,
  outOfStock,
},

        enquiries: {
          total: totalEnquiries,
          pending: pendingEnquiries,
          reviewed: reviewedEnquiries,
          quoted: quotedEnquiries,
          completed: completedEnquiries,
          cancelled: cancelledEnquiries,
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