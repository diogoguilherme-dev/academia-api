import * as Yup from "yup";

export default async function (request, response, next) {
  try {
    const schema = Yup.object().shape({
      date: Yup.date().required("The date is mandatory"),
      description: Yup.string(),
      is_closed: Yup.boolean(),

      open_time: Yup.string().when("is_closed", (isClosed, schema) =>
        isClosed
          ? schema.notRequired()
          : schema.required("Opening hours are mandatory."),
      ),
      close_time: Yup.string().when("is_closed", (isClosed, schema) =>
        isClosed
          ? schema.notRequired()
          : schema.required("The closing time is mandatory."),
      ),
    });

    await schema.validate(request.body, { abortEarly: false });

    return next();
  } catch (err) {
    return response.status(400).json({
      error: "Validation error in the submitted data.",
      messages: err.errors,
    });
  }
}
