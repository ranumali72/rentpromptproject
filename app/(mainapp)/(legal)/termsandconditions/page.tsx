import Loader from "@/components/Loader"

const page = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background py-8 px-2">
      <div className="bg-card card-border rounded-2xl shadow max-w-3xl w-full mx-auto p-8 md:p-12">
        <h1
          className="heading-1 heading-with-border mb-6"
          style={{ color: "#AF9CE5" }}
        >
          Terms and Conditions of Use
        </h1>
        <div className="space-y-6 text-base md:text-lg text-muted-foreground">
          <p>
            Welcome to CREX RentPrompts Website, operated by CREX RentPrompts. By accessing or using our website, you agree to comply with and be bound by the following terms and conditions of use, which together with our privacy policy govern CREX RentPrompts Website relationship with you in relation to this website. If you disagree with any part of these terms and conditions, please do not use our website.
          </p>
          <h2 className="heading-2 mt-8" style={{ color: "#AF9CE5" }}>
            1. The Use of this Website is Subject to the Following Terms:
          </h2>
          <ul className="list-disc pl-8 space-y-2">
            <li>The content of the pages of this website is for your general information and use only. It is subject to change without notice.</li>
            <li>Neither we nor any third parties provide any warranty or guarantee as to the accuracy, timeliness, performance, completeness, or suitability of the information and materials found or offered on this website for any particular purpose. You acknowledge that such information and materials may contain inaccuracies or errors and we expressly exclude liability for any such inaccuracies or errors to the fullest extent permitted by law.</li>
            <li>Your use of any information or materials on this website is entirely at your own risk, for which we shall not be liable. It shall be your own responsibility to ensure that any products, services, or information available through this website meet your specific requirements.</li>
          </ul>
          <h2 className="heading-2 mt-8" style={{ color: "#AF9CE5" }}>
            2. Intellectual Property Rights:
          </h2>
          <ul className="list-disc pl-8 space-y-2">
            <li>This website contains material which is owned by or licensed to us. This material includes, but is not limited to, the design, layout, look, appearance, and graphics. Reproduction is prohibited other than in accordance with the copyright notice, which forms part of these terms and conditions.</li>
            <li>All trademarks reproduced in this website, which are not the property of, or licensed to the operator, are acknowledged on the website.</li>
          </ul>
          <h2 className="heading-2 mt-8" style={{ color: "#AF9CE5" }}>
            3. Unauthorized Use:
          </h2>
          <ul className="list-disc pl-8 space-y-2">
            <li>Unauthorised use of this website may give rise to a claim for damages and/or be a criminal offence.</li>
            <li>From time to time, this website may also include links to other websites. These links are provided for your convenience to provide further information. They do not signify that we endorse the website(s). We have no responsibility for the content of the linked website(s).</li>
          </ul>
          <h2 className="heading-2 mt-8" style={{ color: "#AF9CE5" }}>
            4. Privacy Policy:
          </h2>
          <p>Your use of this website is subject to our Privacy Policy. By using this website, you consent to the processing described therein and warrant that all data provided by you is accurate.</p>
          <h2 className="heading-2 mt-8" style={{ color: "#AF9CE5" }}>
            5. Governing Law:
          </h2>
          <p>Your use of this website and any dispute arising out of such use of the website is subject to the laws of India.</p>
          <h2 className="heading-2 mt-8" style={{ color: "#AF9CE5" }}>
            6. Changes to Terms:
          </h2>
          <p>We reserve the right to amend these terms and conditions at any time. All amendments to these terms and conditions will be posted online. Continued use of this website following such changes shall constitute acceptance of such changes.</p>
          <h2 className="heading-2 mt-8" style={{ color: "#AF9CE5" }}>
            7. Contact Information:
          </h2>
          <ul className="list-disc pl-8 space-y-2">
            <li>For any queries regarding these terms and conditions, please contact us at <a href="mailto:support@rentprompts.com" className="text-primary underline">support@rentprompts.com</a></li>
            <li>CREX RentPrompts Pvt. Ltd.</li>
            <li>Email: support@rentprompts.com</li>
            <li>Contact No: +918269807129</li>
            <li>Address: VF-29, Treasure Town, IDA State, Indore, MP, India - 452012</li>
          </ul>
          <h2 className="heading-2 mt-8" style={{ color: "#AF9CE5" }}>
            8. Digital Asset Generation
          </h2>
          <p>8.1. Digital Asset Generation Policy: This Digital Asset Generation Policy outlines the acceptable use and guidelines for users of our AI product, which generates text and image outputs. Our goal is to ensure that the generated content is ethical, respectful, and free from harmful or offensive material.</p>
          <p>8.2. Acceptable Use:</p>
          <ul className="list-disc pl-8 space-y-2">
            <li>Users are permitted to use the AI product to generate text and image content for personal, educational, and business purposes.</li>
            <li>Content generated should be respectful and adhere to community standards and legal requirements.</li>
          </ul>
          <p>8.3. Prohibited Content:</p>
          <ul className="list-disc pl-8 space-y-2">
            <li>The AI product must not be used to generate any content that is offensive, discriminatory, or harmful. This includes, but is not limited to, content that:</li>
            <li>Promotes or depicts sexual activities, nudity, or adult content.</li>
            <li>Discriminates against, harasses, or incites violence against individuals or groups based on race, religion, ethnicity, gender, sexual orientation, disability, or any other characteristic.</li>
            <li>Contains hate speech, threats, or abusive language.</li>
            <li>Violates any local, national, or international laws or regulations.</li>
          </ul>
          <p>8.4. Monitoring and Enforcement:</p>
          <ul className="list-disc pl-8 space-y-2">
            <li>All generated content is subject to monitoring to ensure compliance with this policy.</li>
            <li>Users found generating prohibited content will face immediate suspension of their account.</li>
            <li>Any digital assets generated in violation of this policy will be frozen, and users will lose access to these assets.</li>
          </ul>
          <p>8.5. Reporting Violations:</p>
          <ul className="list-disc pl-8 space-y-2">
            <li>Users are encouraged to report any violations of this policy to our support team at <a href="mailto:support@rentprompts.com" className="text-primary underline">support@rentprompts.com</a> immediately.</li>
            <li>Reports will be investigated promptly, and appropriate action will be taken against violators.</li>
          </ul>
          <p>8.6. Consequences of Violations:</p>
          <ul className="list-disc pl-8 space-y-2">
            <li>Suspension of User Account: Users found violating this policy will have their accounts suspended without prior notice.</li>
            <li>Freezing of Digital Assets: Any digital assets generated in violation of this policy will be frozen and inaccessible to the user.</li>
            <li>Legal Action: In severe cases, legal action may be taken against users who generate prohibited content.</li>
          </ul>
          <p>8.7. Policy Updates:</p>
          <ul className="list-disc pl-8 space-y-2">
            <li>This policy may be updated periodically to reflect changes in legal requirements, community standards, or business practices.</li>
            <li>Users will be notified of any significant changes to this policy.</li>
          </ul>
          <p>8.8. Respect for the LGBT Community:</p>
          <ul className="list-disc pl-8 space-y-2">
            <li>Content generated must be inclusive and respectful of the LGBT community.</li>
            <li>Any content that discriminates against, harasses, or incites violence against individuals based on their sexual orientation or gender identity is strictly prohibited.</li>
          </ul>
          <p>By using our AI product, users agree to abide by this Digital Asset Generation Policy and understand the consequences of violating it.</p>
        </div>
      </div>
    </div>
  )
}
export default page